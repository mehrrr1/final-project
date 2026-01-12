import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { FiBook, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import API from '../utils/api';

const AdminDashboard = () => {
  const [books, setBooks] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    publicationYear: '',
    genre: '',
    isbn: '',
    coverUrl: '',
    available: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const booksRes = await API.get('/books').catch(err => {
        console.warn('Books endpoint failed:', err.response?.status);
        return { data: [] };
      });
      
      const rentalsRes = await API.get('/books/rental/requests').catch(err => {
        console.warn('Rentals endpoint failed:', err.response?.status);
        return { data: [] };
      });
      
      setBooks(booksRes.data || []);
      setRentals(rentalsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load dashboard data. Please refresh the page.');
      setBooks([]);
      setRentals([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await API.put(`/books/${editingBook._id}`, formData);
        alert('Book updated successfully!');
      } else {
        await API.post('/books', formData);
        alert('Book added successfully!');
      }
      setShowAddModal(false);
      setEditingBook(null);
      setFormData({
        title: '',
        author: '',
        publicationYear: '',
        genre: '',
        isbn: '',
        coverUrl: '',
        available: true
      });
      fetchData();
    } catch (error) {
      console.error('Error saving book:', error);
      alert('Failed to save book');
    }
  };

  const handleEdit = (book) => {
    if (!book.available) {
      alert('Rented books cannot be edited.');
      return;
    }

    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      publicationYear: book.publicationYear,
      genre: book.genre,
      isbn: book.isbn,
      coverUrl: book.coverUrl,
      available: book.available
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id, book) => {
    if (!book.available) {
      alert('Rented books cannot be deleted.');
      return;
    }

    if (!window.confirm('Are you sure you want to delete this book?')) return;
    
    try {
      await API.delete(`/books/${id}`);
      alert('Book deleted successfully!');
      fetchData();
    } catch (error) {
      console.error('Error deleting book:', error);
      alert('Failed to delete book');
    }
  };

  const handleRentalStatus = async (rentalId, status) => {
    try {
      await API.put(`/books/rental/${rentalId}`, { status });
      alert(`Rental ${status.replace('_', ' ')} successfully!`);
      fetchData();
    } catch (error) {
      console.error('Error updating rental:', error);
      alert('Failed to update rental status');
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

  const rentedBooksCount = books.filter(b => !b.available).length;
  const pendingRequestsCount = rentals.filter(r => r.status === 'pending').length;
  const returnRequestsCount = rentals.filter(r => r.status === 'return_requested').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage books and rental requests</p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <div className="flex items-center">
              <div className="ml-3">
                <p className="text-sm font-medium text-red-800">{error}</p>
                <button
                  onClick={fetchData}
                  className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded text-sm"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stats - 4 Cards Perfect Spacing */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <FiBook className="h-8 w-8 text-amber-700 mb-4" />
            <p className="text-3xl font-bold text-gray-800 mb-2">{books.length}</p>
            <p className="text-gray-600">Total Books</p>
          </div>
          
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <FiBook className="h-8 w-8 text-green-600 mb-4" />
            <p className="text-3xl font-bold text-gray-800 mb-2">
              {books.filter(b => b.available).length}
            </p>
            <p className="text-gray-600">Available Books</p>
          </div>
          
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <FiBook className="h-8 w-8 text-orange-600 mb-4" />
            <p className="text-3xl font-bold text-gray-800 mb-2">{rentedBooksCount}</p>
            <p className="text-gray-600">Rented Books</p>
          </div>
          
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <FiBook className="h-8 w-8 text-yellow-600 mb-4" />
            <p className="text-3xl font-bold text-gray-800 mb-2">{pendingRequestsCount}</p>
            <p className="text-gray-600">Pending Requests</p>
          </div>
        </div>

        {/* Books Section - ✅ ADDED USER RETURN TRACKING */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Books</h2>
            <button
              onClick={() => {
                setShowAddModal(true);
                setEditingBook(null);
                setFormData({
                  title: '',
                  author: '',
                  publicationYear: '',
                  genre: '',
                  isbn: '',
                  coverUrl: '',
                  available: true
                });
              }}
              className="bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
            >
              <FiPlus />
              <span>Add Book</span>
            </button>
          </div>

          {books.length === 0 ? (
            <div className="text-center py-12">
              <FiBook className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No books found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Genre</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ISBN</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {books.map(book => {
                    const isRented = !book.available;
                    // ✅ NEW: Show user return info if available
                    const returnInfo = book.lastReturnedAt || book.returnedByUser || book.lastReturn;

                    return (
                      <tr key={book._id}>
                        <td className="px-4 py-4 text-sm text-gray-800">{book.title}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{book.author}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{book.genre}</td>
                        <td className="px-4 py-4 text-sm text-gray-600">{book.isbn}</td>
                        <td className="px-4 py-4">
                          <div className="space-y-1">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                book.available
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {book.available ? 'Available' : 'Rented'}
                            </span>
                            {/* ✅ NEW: User Return Tracking */}
                            {book.available && returnInfo && (
                              <div className="text-xs text-gray-500 mt-1 bg-blue-50 px-2 py-1 rounded">
                                {typeof returnInfo === 'string' 
                                  ? `Returned: ${returnInfo}`
                                  : `User Return ${new Date(returnInfo).toLocaleDateString()}`
                                }
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEdit(book)}
                              disabled={isRented}
                              className={`text-blue-600 p-2 rounded hover:bg-blue-50 ${
                                isRented
                                  ? 'opacity-40 cursor-not-allowed'
                                  : 'hover:text-blue-800'
                              }`}
                              title={
                                isRented
                                  ? 'Cannot edit a rented book'
                                  : 'Edit book'
                              }
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              onClick={() => handleDelete(book._id, book)}
                              disabled={isRented}
                              className={`text-red-600 p-2 rounded hover:bg-red-50 ${
                                isRented
                                  ? 'opacity-40 cursor-not-allowed'
                                  : 'hover:text-red-800'
                              }`}
                              title={
                                isRented
                                  ? 'Cannot delete a rented book'
                                  : 'Delete book'
                                }
                                >
                                  <FiTrash2 />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
    
            {/* Rental Requests Section */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Rental Requests</h2>
                <button
                  onClick={fetchData}
                  disabled={loading}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                >
                  Refresh
                </button>
              </div>
    
              {rentals.length === 0 ? (
                <div className="text-center py-12">
                  <FiBook className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No rental requests</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Book</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {rentals.map(rental => (
                        <tr key={rental._id}>
                          <td className="px-4 py-4 text-sm text-gray-800">{rental.bookTitle}</td>
                          <td className="px-4 py-4 text-sm text-gray-600">{rental.userName}</td>
                          <td className="px-4 py-4 text-sm text-gray-600">{rental.userEmail}</td>
                          <td className="px-4 py-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                rental.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : rental.status === 'approved'
                                  ? 'bg-blue-100 text-blue-800'
                                  : rental.status === 'return_requested'
                                  ? 'bg-purple-100 text-purple-800'
                                  : rental.status === 'returned'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {rental.status?.replace('_', ' ').toUpperCase() || 'Unknown'}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            {rental.status === 'pending' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleRentalStatus(rental._id, 'approved')}
                                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleRentalStatus(rental._id, 'rejected')}
                                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                            {rental.status === 'return_requested' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleRentalStatus(rental._id, 'returned')}
                                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                                >
                                  Confirm Returned
                                </button>
                                <button
                                  onClick={() => handleRentalStatus(rental._id, 'approved')}
                                  className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm"
                                >
                                  Not Returned
                                </button>
                              </div>
                            )}
                            {rental.status === 'approved' && (
                              <span className="text-sm text-gray-500">Awaiting user return</span>
                            )}
                            {['rejected', 'returned'].includes(rental.status) && (
                              <span className="text-sm text-gray-500">Completed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
    
          {/* Add/Edit Book Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-screen overflow-y-auto">
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">
                    {editingBook ? 'Edit Book' : 'Add New Book'}
                  </h3>
                  
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 outline-none"
                        />
                      </div>
    
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Author *</label>
                        <input
                          type="text"
                          name="author"
                          value={formData.author}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 outline-none"
                        />
                      </div>
    
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Publication Year *</label>
                        <input
                          type="number"
                          name="publicationYear"
                          value={formData.publicationYear}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 outline-none"
                        />
                      </div>
    
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Genre *</label>
                        <input
                          type="text"
                          name="genre"
                          value={formData.genre}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 outline-none"
                        />
                      </div>
    
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">ISBN *</label>
                        <input
                          type="text"
                          name="isbn"
                          value={formData.isbn}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 outline-none"
                        />
                      </div>
    
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Cover URL</label>
                        <input
                          type="url"
                          name="coverUrl"
                          value={formData.coverUrl}
                          onChange={handleChange}
                          placeholder="https://example.com/cover.jpg"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 outline-none"
                        />
                      </div>
                    </div>
    
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        name="available"
                        checked={formData.available}
                        onChange={handleChange}
                        className="h-4 w-4 text-amber-700 focus:ring-amber-700 border-gray-300 rounded"
                      />
                      <label className="ml-2 text-sm text-gray-700">Available for rent</label>
                    </div>
    
                    <div className="flex space-x-4">
                      <button
                        type="submit"
                        className="bg-amber-700 hover:bg-amber-800 text-white px-6 py-2 rounded-lg font-medium"
                      >
                        {editingBook ? 'Update Book' : 'Add Book'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddModal(false);
                          setEditingBook(null);
                        }}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    };
    
    export default AdminDashboard;