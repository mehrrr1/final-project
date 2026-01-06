// frontend/src/pages/MyBook.jsx
import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { FiHeart, FiBookOpen } from 'react-icons/fi';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const MyBook = () => {
  const [rentedBooks, setRentedBooks] = useState([]);
  const [likedBooks, setLikedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('rented');
  const { user } = useAuth();

  useEffect(() => {
    fetchAllBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAllBooks = async () => {
    try {
      setLoading(true);
      const response = await API.get('/books'); // GET /api/books
      const books = response.data;

      const userId = user?._id || user?.id || user?.userId;

      // books where current user is renter
      const userRentedBooks = books.filter(
        (book) => book.rentedBy && book.rentedBy.toString() === userId
      );
      setRentedBooks(userRentedBooks);

      // books liked by current user
      const userLikedBooks = books.filter(
        (book) =>
          Array.isArray(book.likedBy) &&
          book.likedBy.some((id) => id.toString() === userId)
      );
      setLikedBooks(userLikedBooks);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBooks = activeTab === 'rented' ? rentedBooks : likedBooks;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-amber-700"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1920')"
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-white via-amber-50/50 to-orange-50/30"></div>

      <Navbar />

      <div className="relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 drop-shadow-md">
              My Collection
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto drop-shadow-sm">
              Your rented books and favorites
            </p>
          </div>

          <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl ring-1 ring-gray-200 p-6 lg:p-8">
            <div className="bg-gray-50/50 rounded-xl border border-gray-200 p-1 mb-8">
              <nav className="-mb-px flex space-x-1">
                <button
                  onClick={() => setActiveTab('rented')}
                  className={`flex-1 py-3 px-4 border-2 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200 rounded-xl ${
                    activeTab === 'rented'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-amber-50 hover:border-amber-300 hover:shadow-md'
                  }`}
                >
                  <FiBookOpen className="h-4 w-4" />
                  <span>Rented ({rentedBooks.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('liked')}
                  className={`flex-1 py-3 px-4 border-2 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200 rounded-xl ${
                    activeTab === 'liked'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-amber-50 hover:border-amber-300 hover:shadow-md'
                  }`}
                >
                  <FiHeart className="h-4 w-4" />
                  <span>Liked ({likedBooks.length})</span>
                </button>
              </nav>
            </div>

            {filteredBooks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <BookCard
                    key={book._id}
                    book={book}
                    onLike={fetchAllBooks} // refresh after like
                    isRented={activeTab === 'rented'}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="w-24 h-24 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <FiBookOpen className="h-12 w-12 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  No {activeTab === 'rented' ? 'rented books' : 'liked books'} yet
                </h3>
                <p className="text-lg text-gray-600 max-w-md mx-auto">
                  {activeTab === 'rented'
                    ? 'Rent books from our collection to see them here.'
                    : 'Like books to add them to your favorites.'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyBook;