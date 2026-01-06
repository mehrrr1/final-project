import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiX, FiLogOut, FiUser, FiBook, FiHome } from 'react-icons/fi';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/home" className="flex items-center space-x-2">
              <div className="bg-amber-600 p-2 rounded-lg">
                <FiBook className="h-6 w-6 text-white" />
              </div>
              <span className="text-white font-bold text-xl">BookVault</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-4">
              <Link
                to="/home"
                className="text-amber-100 hover:bg-amber-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
              >
                <FiHome />
                <span>Home</span>
              </Link>
              
              {/* 🔥 MY BOOKS - ONLY FOR NON-ADMINS */}
              {!isAdmin && (
                <Link
                  to="/books"
                  className="text-amber-100 hover:bg-amber-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
                >
                  <FiBook />
                  <span>My Books</span>
                </Link>
              )}

              {isAdmin ? (
                <>
                  <Link
                    to="/admin/dashboard"
                    className="text-amber-100 hover:bg-amber-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/admin/users"
                    className="text-amber-100 hover:bg-amber-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Manage Users
                  </Link>
                </>
              ) : (
                <Link
                  to="/profile"
                  className="text-amber-100 hover:bg-amber-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
                >
                  <FiUser />
                  <span>Profile</span>
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
              >
                <FiLogOut />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-amber-100 hover:text-white hover:bg-amber-700"
            >
              {isOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-amber-800">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link
              to="/home"
              className="text-amber-100 hover:bg-amber-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            
            {/* 🔥 MY BOOKS - ONLY FOR NON-ADMINS (MOBILE TOO) */}
            {!isAdmin && (
              <Link
                to="/books"
                className="text-amber-100 hover:bg-amber-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsOpen(false)}
              >
                My Books
              </Link>
            )}

            {isAdmin ? (
              <>
                <Link
                  to="/admin/dashboard"
                  className="text-amber-100 hover:bg-amber-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/users"
                  className="text-amber-100 hover:bg-amber-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Manage Users
                </Link>
              </>
            ) : (
              <Link
                to="/profile"
                className="text-amber-100 hover:bg-amber-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                onClick={() => setIsOpen(false)}
              >
                Profile
              </Link>
            )}

            <button
              onClick={() => {
                handleLogout();
                setIsOpen(false);
              }}
              className="w-full text-left text-amber-100 hover:bg-red-700 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;