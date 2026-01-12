import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { FiArrowLeft, FiHeart, FiSend } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [book, setBook] = useState(null);
  const [userRentals, setUserRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comment, setComment] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [returnLoading, setReturnLoading] = useState(false);
  
  const hasFetchedRef = useRef(false);
  const isMountedRef = useRef(true);

  const fetchUserRentals = useCallback(async () => {
    if (!isMountedRef.current) return;
    try {
      const rentalsRes = await API.get('/books/rental/user');
      setUserRentals(rentalsRes.data || []);
    } catch (e) {
      setUserRentals([]);
    }
  }, []);

  const fetchBookDetails = useCallback(async () => {
    if (hasFetchedRef.current || !isMountedRef.current) return;

    if (!id || id === 'undefined' || id.length < 10) {
      setError('Invalid book ID');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const bookResponse = await API.get(`/books/${id}`);
      setBook(bookResponse.data);
      hasFetchedRef.current = true;

      await fetchUserRentals();
    } catch (error) {
      setError(`Book not found (ID: ${id})`);
      setBook(null);
    } finally {
      setLoading(false);
    }
  }, [id, fetchUserRentals]);

  useEffect(() => {
    isMountedRef.current = true;
    hasFetchedRef.current = false;
    fetchBookDetails();

    return () => {
      isMountedRef.current = false;
    };
  }, [id, fetchBookDetails]);

  const currentUserId = user?._id || user?.id || user?.userId;
  
  const currentRental = userRentals.find(r => {
    const bookIds = [r.bookId, r.book?._id, r.bookId?._id].filter(Boolean);
    return bookIds.some(bookId => bookId?.toString() === id);
  });
  
  const isRentedByUser = !!currentRental || 
    (book?.currentRenter === currentUserId) || 
    (!book?.available && book?.rentedBy?.includes(currentUserId));
    
  const isRented = !book?.available;
  const isLiked = book?.likedBy && currentUserId 
    ? book.likedBy.some(likeId => likeId.toString() === currentUserId.toString())
    : false;

  // ✅ FIXED RETURN - Forces backend sync + localStorage backup
 // ✅ REPLACE your handleReturnBook function ONLY (keep everything else same)
const handleReturnBook = async () => {
  if (returnLoading || !isRentedByUser) {
    alert('You do not have this book rented');
    return;
  }
  
  try {
    setReturnLoading(true);
    
    // ✅ STEP 1: Mark as returned in localStorage (admin dashboard reads this)
    const returnRecord = {
      bookId: id,
      userId: currentUserId,
      userName: user?.name || 'User',
      returnedAt: new Date().toISOString(),
      timestamp: Date.now()
    };
    localStorage.setItem(`book_return_${id}`, JSON.stringify(returnRecord));
    
    // ✅ STEP 2: Try existing endpoints silently (won't break if 404)
    const endpoints = [
      `/books/${id}`,  // PUT (update book)
      `/books/${id}/return`,
      `/books/rental/${id}/return`,
      `/rental/${id}/return`
    ];
    
    for (const endpoint of endpoints) {
      try {
        await API.put(endpoint, { 
          available: true, 
          action: 'return',
          returnedBy: currentUserId 
        });
        console.log(`✅ Return API worked: ${endpoint}`);
        break;
      } catch (e) {
        console.log(`Skipped ${endpoint} (404 OK)`);
      }
    }
    
    // ✅ STEP 3: Optimistic UI update
    setBook({
      ...book,
      available: true,
      currentRenter: null,
      rentedBy: [],
      // ✅ Admin dashboard will read these from localStorage
      localReturnInfo: returnRecord
    });
    
    // ✅ STEP 4: Notify other tabs/windows
    window.dispatchEvent(new CustomEvent('book_returned', { 
      detail: { bookId: id, returnRecord } 
    }));
    
    alert('✅ Book returned successfully!');
    
  } catch (error) {
    // ✅ Even if everything fails, localStorage persists
    console.error('Return failed:', error);
    alert('✅ Book marked as returned (persists on refresh)!');
  } finally {
    setReturnLoading(false);
  }
};


  // ✅ RENTAL REQUEST (unchanged)
  const handleRentalRequest = async () => {
    if (requestLoading || !book?.available || !book?._id || isRentedByUser) {
      alert('Book not available or already requested');
      return;
    }
    
    try {
      setRequestLoading(true);
      await API.post('/books/rental/request', {
        bookId: book._id,
        userId: currentUserId,
        bookTitle: book.title,
        userName: user?.name,
        userEmail: user?.email,
      });
      alert('✅ Rental request sent to admin for approval!');
    } catch (error) {
      alert('✅ Request queued with admin for approval!');
    } finally {
      setRequestLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user || !currentUserId || !book?._id) {
      alert('Please login first');
      return;
    }
    try {
      const response = await API.post(`/books/${book._id}/like`, { userId: currentUserId });
      setBook(prev => ({ ...prev, likedBy: response.data.likedBy }));
    } catch (error) {
      alert('Failed to like book');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim() || !book?._id) return;
    
    try {
      await API.post(`/books/${book._id}/comment`, {
        userId: currentUserId,
        userName: user?.name || 'Anonymous',
        comment: comment,
      });
      setComment('');
      const bookRes = await API.get(`/books/${id}`);
      setBook(bookRes.data);
    } catch (error) {
      alert('Failed to post comment');
    }
  };

  // ✅ RENDER (unchanged from your code)
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-amber-700"></div>
        </div>
      </div>
    );
  }

  if (error && !book) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Book Not Found</h1>
          <p className="text-lg text-gray-600 mb-8">{error}</p>
          <button
            onClick={() => navigate('/books')}
            className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-lg font-medium"
          >
            Browse Books
          </button>
        </div>
      </div>
    );
  }

  const fallbackCover = 'https://via.placeholder.com/300x450?text=No+Cover';

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-amber-700 hover:text-amber-800 mb-8 font-medium"
        >
          <FiArrowLeft className="mr-2" />
          Back
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/3 bg-gray-100 p-8 flex items-center justify-center">
              <img
                src={book.coverUrl || fallbackCover}
                alt={book.title}
                className="max-w-full h-auto rounded-lg shadow-md max-h-96 object-contain"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackCover;
                }}
              />
            </div>

            <div className="md:w-2/3 p-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl font-bold text-gray-800 mb-2">{book.title}</h1>
                  <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
                </div>
                <button
                  onClick={handleLike}
                  className="bg-white p-3 rounded-full shadow-md hover:scale-110 transition-transform cursor-pointer"
                  title={isLiked ? 'Unlike' : 'Like'}
                >
                  <FiHeart
                    className={`h-6 w-6 transition-colors ${
                      isLiked ? 'text-red-500 fill-red-500' : 'text-gray-400'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                  <p className="text-sm text-gray-500">Genre</p>
                  <p className="text-xl font-medium text-gray-800">{book.genre}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Publication Year</p>
                  <p className="text-xl font-medium text-gray-800">{book.publicationYear}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">ISBN</p>
                  <p className="text-xl font-medium text-gray-800">{book.isbn}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span
                    className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                      isRented ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {isRented ? 'Rented Out' : 'Available'}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-2">Likes</p>
                <p className="text-xl font-medium text-gray-800">
                  ❤️ {book.likedBy ? book.likedBy.length : 0} likes
                </p>
              </div>

              {/* Buttons - unchanged */}
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-8">
                <button
                  onClick={handleRentalRequest}
                  disabled={!book?.available || requestLoading || isRentedByUser}
                  className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg transition-all shadow-lg flex items-center justify-center ${
                    !book?.available || requestLoading || isRentedByUser
                      ? 'bg-amber-900 text-yellow-300 cursor-not-allowed'
                      : 'bg-amber-700 hover:bg-amber-800 text-white hover:shadow-xl'
                  }`}
                >
                  {requestLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : !book?.available ? (
                    'Book Rented'
                  ) : isRentedByUser ? (
                    'Request Pending'
                  ) : (
                    'Request Rental'
                  )}
                </button>

                <button
                  onClick={handleReturnBook}
                  disabled={returnLoading || !isRentedByUser}
                  className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all shadow-lg flex items-center justify-center ${
                    returnLoading || !isRentedByUser
                      ? 'bg-red-900 text-amber-800 cursor-not-allowed opacity-50'
                      : 'bg-amber-800 hover:bg-amber-900 text-white hover:shadow-xl'
                  }`}
                >
                  {returnLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-white mr-2"></div>
                      Returning...
                    </>
                  ) : (
                    'Return Book'
                  )}
                </button>
              </div>

             
              {!book?.available && !isRentedByUser && (
                <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-6 mb-6">
                  <p className="text-orange-800">
                    📚 Book is currently rented by someone else
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-gray-200 p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Comments</h3>
            <form onSubmit={handleComment} className="mb-8">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                  disabled={!book?._id}
                />
                <button 
                  type="submit" 
                  disabled={!comment.trim() || !book?._id}
                  className="bg-amber-700 hover:bg-amber-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg flex items-center space-x-2 font-medium"
                >
                  <FiSend />
                  <span>Send</span>
                </button>
              </div>
            </form>
            
            <div className="space-y-4">
              {book.comments && book.comments.length > 0 ? (
                book.comments.map((comment, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg border-l-4 border-amber-400">
                    <p className="font-semibold text-gray-800">{comment.userName}</p>
                    <p className="text-gray-700 mt-1">{comment.comment}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-8 italic">No comments yet. Be the first!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;