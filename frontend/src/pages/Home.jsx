import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import BookCard from '../components/BookCard';
import { FiSearch, FiFilter } from 'react-icons/fi';
import API from '../utils/api';

const Home = () => {
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [genreFilter, setGenreFilter] = useState('all');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await API.get('/books');
      setBooks(response.data);
      setFilteredBooks(response.data);
      
      // Extract unique genres
      const uniqueGenres = [...new Set(response.data.map(book => book.genre))];
      setGenres(uniqueGenres);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  // Update like data without refreshing
  const handleLikeUpdate = (bookId, newLikedBy) => {
    setFilteredBooks(prevBooks => 
      prevBooks.map(book => 
        book._id === bookId ? { ...book, likedBy: newLikedBy } : book
      )
    );
    setBooks(prevBooks => 
      prevBooks.map(book => 
        book._id === bookId ? { ...book, likedBy: newLikedBy } : book
      )
    );
  };

  // Filter books based on availability and genre
  useEffect(() => {
    let filtered = [...books];

    // Filter by availability
    if (filter === 'available') {
      filtered = filtered.filter(book => book.available);
    } else if (filter === 'rented') {
      filtered = filtered.filter(book => !book.available);
    }

    // Filter by genre
    if (genreFilter !== 'all') {
      filtered = filtered.filter(book => book.genre === genreFilter);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      filtered = filtered.filter(book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.genre.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredBooks(filtered);
  }, [searchTerm, filter, genreFilter, books]);

  const handleSearch = (e) => {
    e.preventDefault();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div 
        className="relative bg-cover bg-center h-96"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1920')`,
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="relative z-10 flex flex-col items-center justify-center h-full px-4">
          <h1 className="text-5xl font-bold text-white mb-4 text-center">
            Discover Your Next Great Read
          </h1>
          <p className="text-xl text-gray-200 mb-8 text-center">
            Explore thousands of books from our collection
          </p>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="w-full max-w-2xl">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for books, authors, or genres..."
                className="w-full px-6 py-4 pr-12 rounded-full text-gray-800 focus:outline-none focus:ring-4 focus:ring-amber-500"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 bg-amber-700 hover:bg-amber-800 text-white p-2 rounded-full transition"
              >
                <FiSearch className="h-6 w-6" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Books Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filters - Added from BookList */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="flex items-center mb-4">
            <FiFilter className="h-5 w-5 text-gray-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Availability
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
              >
                <option value="all">All Books</option>
                <option value="available">Available Only</option>
                <option value="rented">Rented Only</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Genre
              </label>
              <select
                value={genreFilter}
                onChange={(e) => setGenreFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
              >
                <option value="all">All Genres</option>
                {genres.map(genre => (
                  <option key={genre} value={genre}>{genre}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            {searchTerm ? 'Search Results' : 'Featured Books'}
          </h2>
          <button
            onClick={fetchBooks}
            className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-lg font-medium transition"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-amber-700"></div>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <p className="text-gray-600">
                Showing {filteredBooks.length} of {books.length} books
              </p>
            </div>
            
            {filteredBooks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredBooks.map((book) => (
                  <BookCard 
                    key={book._id} 
                    book={book} 
                    onLike={handleLikeUpdate}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg mb-4">No books found.</p>
                <button
                  onClick={fetchBooks}
                  className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-lg"
                >
                  View All Books
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;