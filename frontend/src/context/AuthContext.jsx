import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../utils/api';

export const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsAdmin(userData.role === 'admin');
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      
      if (response.data.success) {
        const userData = response.data.user;
        setUser(userData);
        setIsAdmin(userData.role === 'admin');
        localStorage.setItem('user', JSON.stringify(userData));
        return { success: true, isAdmin: userData.role === 'admin' };
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const signup = async (userData) => {
    try {
      const response = await API.post('/auth/signup', userData);
      
      if (response.data.success) {
        const newUser = response.data.user;
        setUser(newUser);
        setIsAdmin(false);
        localStorage.setItem('user', JSON.stringify(newUser));
        return { success: true };
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Signup failed' 
      };
    }
  };

  const logout = () => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('user');
  };

  const value = {
    user,
    isAdmin,
    login,
    signup,
    logout,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};