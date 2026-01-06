import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiBook } from 'react-icons/fi';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    place: '',
    age: '',
    email: '',
    education: '',
    phone: '',
    password: '',
    termsAccepted: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    // For phone: allow only digits and max 10 chars
    if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, ''); // remove non‑digits [web:14]
      if (digitsOnly.length > 10) return;          // enforce 10 digits max [web:7][web:28]
      setFormData(prev => ({
        ...prev,
        [name]: digitsOnly
      }));
      return;
    }

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Phone number validation: exactly 10 digits, only numbers
  const isValidPhone = (phone) => {
    const phoneRegex = /^\d{10}$/; // 10 digits only [web:1][web:8][web:17]
    return phoneRegex.test(phone);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Required fields validation
    if (!formData.name || !formData.email || !formData.phone || !formData.age || !formData.password) {
      setError('Please fill in all required fields');
      return;
    }

    // Phone number validation
    if (!isValidPhone(formData.phone)) {
      setError('Please enter a valid 10-digit phone number (numbers only)');
      return;
    }

    // Age validation (must be 13 or above for library membership)
    if (formData.age < 13) {
      setError('Age must be 13 or above');
      return;
    }

    if (!formData.termsAccepted) {
      setError('Please accept the terms and conditions');
      return;
    }

    setLoading(true);
    const result = await signup(formData);
    setLoading(false);

    if (result.success) {
      navigate('/home');
    } else {
      setError(result.message || 'Signup failed');
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat relative py-12"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=1920')`,
      }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-60"></div>
      
      <div className="relative z-10 w-full max-w-2xl px-6">
        <div className="bg-white bg-opacity-95 rounded-2xl shadow-2xl p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="bg-gradient-to-r from-amber-700 to-amber-900 p-4 rounded-full mb-4">
              <FiBook className="h-12 w-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-amber-900 mb-2">BookVault</h1>
          </div>
          
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
            Join Our Library
          </h2>
          <p className="text-center text-gray-600 mb-8">
            Create your account to start reading
          </p>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name 
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
                  placeholder="Your Name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address 
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
                  placeholder="Enter email"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password 
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
                  placeholder="Enter password"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number 
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
                  placeholder="10-digit number"
                  maxLength={10}                 // UI limit [web:7][web:28]
                  pattern="\d{10}"               // HTML validation [web:7][web:16]
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Place
                </label>
                <input
                  type="text"
                  name="place"
                  value={formData.place}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
                  placeholder="Place"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age 
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none"
                  placeholder="Age"
                  min="13"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Education 
                </label>
                <select
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-700 focus:border-transparent outline-none bg-white"
                  required
                >
                  <option value="">Select Education Level</option>
                  <option value="UG">UG (Under Graduate)</option>
                  <option value="PG">PG (Post Graduate)</option>
                  <option value="Others">Others</option>
                </select>
              </div>
            </div>

            <div className="flex items-start">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleChange}
                className="mt-1 h-4 w-4 text-amber-700 focus:ring-amber-700 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">
                I accept the terms and conditions. I understand that a fine will be charged if the book is not returned or damaged. *
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-700 to-amber-900 text-white py-3 rounded-lg font-semibold hover:from-amber-800 hover:to-amber-950 transition duration-300 shadow-lg disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-amber-700 font-semibold hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;