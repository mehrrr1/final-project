import React from 'react';
import { Link } from 'react-router-dom';
import { FiBookOpen } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';


const BookCard = ({ book, onLike }) => {
  const { user } = useAuth();


  // Safely get the user's ID (handles _id, id, or userId)
  const currentUserId = user?._id || user?.id || user?.userId;


  // Check if current user's ID is in the likedBy array
  const isLiked = book.likedBy && currentUserId
    ? book.likedBy.some(id => id.toString() === currentUserId.toString())
    : false;


  const likeCount = book.likedBy ? book.likedBy.length : 0;


  const handleLike = async (e) => {
    e.preventDefault();


    console.log("Current User Object:", user);


    if (!user || !currentUserId) {
      alert("Please login to like books");
      return;
    }


    console.log("User ID being sent:", currentUserId);


    try {
      // Send the robust ID we found
      const response = await API.post(`/books/${book._id}/like`, { 
        userId: currentUserId 
      });


      console.log("Like Success:", response.data);


      if (onLike) {
        onLike(book._id, response.data.likedBy);
      }
    } catch (error) {
      console.error('Error liking book:', error);
      console.log("Error Response:", error.response?.data);
      alert(error.response?.data?.message || "Failed to like book");
    }
  };


  return (
    <div className="bg-white rounded-lg shadow-lg hover:shadow-2xl transition-shadow duration-300 overflow-hidden">
      <div className="relative">
        <img 
          src={book.coverUrl || 'https://via.placeholder.com/200x300?text=No+Cover'} 
          alt={book.title}
          className="w-full h-64 object-cover"
        />
        
        <button
          onClick={handleLike}
          className="absolute top-2 right-2 bg-white p-2 rounded-full shadow-md hover:scale-110 transition-all cursor-pointer"
          title={isLiked ? "Unlike" : "Like"}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className={`h-5 w-5 transition-colors ${isLiked ? 'text-red-500' : 'text-gray-600'}`}
            fill={isLiked ? 'currentColor' : 'none'}
            viewBox="0 0 24 24" 
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        
        {likeCount > 0 && (
          <div className="absolute top-2 left-2 bg-white px-2 py-1 rounded-full shadow-md">
            <span className="text-xs font-medium text-red-500">❤️ {likeCount}</span>
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-bold text-lg text-gray-800 line-clamp-2 mb-2">{book.title}</h3>
        <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
        
        <div className="flex items-center justify-between mt-4">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${book.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {book.available ? 'Available' : 'Rented'}
          </span>
          <Link to={`/book/${book._id}`} className="bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 rounded-md text-sm flex items-center space-x-1">
            <FiBookOpen /><span>Details</span>
          </Link>
        </div>
      </div>
    </div>
  );
};


export default BookCard;