// frontend/src/pages/BookDetails.jsx
import React, { useState, useEffect } from 'react';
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
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);
  const [isRequested, setIsRequested] = useState(false);

  useEffect(() => {
    fetchBookDetails();
  }, [id]);

  const fetchBookDetails = async () => {
    try {
      setLoading(true);
      const response = await API.get(`/books/${id}`);
      setBook(response.data);
    } catch (error) {
      console.error('Error fetching book details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    const currentUserId = user?._id || user?.id || user?.userId;

    if (!user || !currentUserId) {
      alert('Please login to like books');
      return;
    }

    try {
      const response = await API.post(`/books/${id}/like`, {
        userId: currentUserId,
      });

      setBook((prev) => ({
        ...prev,
        likedBy: response.data.likedBy,
      }));
    } catch (error) {
      console.error('Error liking book:', error);
      alert('Failed to like book');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      await API.post(`/books/${id}/comment`, {
        userId: user.id || user._id,
        userName: user.name,
        comment: comment,
      });
      setComment('');
      fetchBookDetails();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleRentalRequest = async () => {
    if (requestLoading) return;

    try {
      setRequestLoading(true);

      if (isRequested) {
        // CANCEL REQUEST
        await API.delete('/books/rental/request/' + book._id);
        setIsRequested(false);
      } else {
        // CREATE REQUEST
        await API.post('/books/rental/request', {
          bookId: book._id,
          userId: user.id || user._id,
          bookTitle: book.title,
          userName: user.name,
          userEmail: user.email,
        });
        setIsRequested(true);
      }
    } catch (error) {
      console.error('Error with rental request:', error);
      setIsRequested(!isRequested);
    } finally {
      setRequestLoading(false);
    }
  };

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

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <p className="text-center text-gray-600">Book not found</p>
        </div>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id || user?.userId;
  const isLiked =
    book.likedBy && currentUserId
      ? book.likedBy.some((id) => id.toString() === currentUserId.toString())
      : false;

  // rented flags
  const isRented = !book.available;
  const isRentedByUser =
    isRented &&
    book.rentedBy &&
    currentUserId &&
    book.rentedBy.toString() === currentUserId.toString();

  const fallbackCover =
    'https://via.placeholder.com/300x450?text=No+Cover';

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-amber-700 hover:text-amber-800 mb-6 font-medium"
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
                className="max-w-full h-auto rounded-lg shadow-md"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackCover;
                }}
              />
            </div>

            <div className="md:w-2/3 p-8">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-4xl font-bold text-gray-800 mb-2">
                    {book.title}
                  </h1>
                  <p className="text-xl text-gray-600 mb-4">
                    by {book.author}
                  </p>
                </div>

                <button
                  onClick={handleLike}
                  className="bg-white p-3 rounded-full shadow-md hover:scale-110 transition-transform cursor-pointer"
                  title={isLiked ? 'Unlike' : 'Like'}
                >
                  <FiHeart
                    className={`h-6 w-6 transition-colors ${
                      isLiked
                        ? 'text-red-500 fill-red-500'
                        : 'text-gray-400'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Genre</p>
                  <p className="text-lg font-medium text-gray-800">
                    {book.genre}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Publication Year</p>
                  <p className="text-lg font-medium text-gray-800">
                    {book.publicationYear}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">ISBN</p>
                  <p className="text-lg font-medium text-gray-800">
                    {book.isbn}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Availability</p>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      !isRented
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {!isRented
                      ? 'Available'
                      : isRentedByUser
                      ? 'Rented by you'
                      : 'Rented'}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-2">Likes</p>
                <p className="text-lg font-medium text-gray-800">
                  ❤️ {book.likedBy ? book.likedBy.length : 0} likes
                </p>
              </div>

              <button
                onClick={handleRentalRequest}
                disabled={isRented || requestLoading}
                className={`w-full py-3 rounded-lg font-semibold transition-all duration-200 ${
                  !isRented && !requestLoading
                    ? isRequested
                      ? 'bg-amber-950 hover:bg-amber-600 text-white'
                      : 'bg-amber-800 hover:bg-amber-700 text-white'
                    : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                }`}
              >
                {requestLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-amber-700"></div>
                    <span>Updating...</span>
                  </div>
                ) : isRented ? (
                  isRentedByUser ? 'You have rented this book' : 'Currently Rented'
                ) : isRequested ? (
                  'Cancel Request'
                ) : (
                  'Request to Rent'
                )}
              </button>
            </div>
          </div>

          <div className="border-t border-gray-200 p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Comments
            </h3>

            <form onSubmit={handleComment} className="mb-6">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
                />
                <button
                  type="submit"
                  className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-lg flex items-center space-x-1"
                >
                  <FiSend />
                  <span>Send</span>
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {book.comments && book.comments.length > 0 ? (
                book.comments.map((comment, index) => (
                  <div key={index} className="bg-gray-50 p-4 rounded-lg">
                    <p className="font-semibold text-gray-800">
                      {comment.userName}
                    </p>
                    <p className="text-gray-600 mt-1">{comment.comment}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">
                  No comments yet. Be the first to comment!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetails;