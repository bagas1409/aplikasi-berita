// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { token } = useAuth();

  if (!token) {
    // Jika tidak ada token, arahkan pengguna ke halaman login
    return <Navigate to="/login" />;
  }

  // Jika ada token, tampilkan halaman yang seharusnya
  return children;
};

export default ProtectedRoute;