// src/components/AdminRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from 'jwt-decode'; // Kita perlu paket baru!

const AdminRoute = ({ children }) => {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" />;

  const decoded = jwtDecode(token);
  if (decoded.role !== 'ADMIN') {
    return <Navigate to="/dashboard" />; // Arahkan ke dasbor jurnalis jika bukan admin
  }

  return children;
};

export default AdminRoute;