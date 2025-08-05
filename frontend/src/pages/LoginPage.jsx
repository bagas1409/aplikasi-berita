// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from 'jwt-decode';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  // State terpisah untuk pesan error dan status loading
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // 1. Mulai loading, tombol akan nonaktif
    setError(''); // Bersihkan error lama

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      // Jika server merespons dengan error (status bukan 2xx)
      if (!response.ok) {
        throw new Error(result.message || 'Terjadi kesalahan.');
      }

      // Jika respons sukses
      login(result.token);

      // Langsung arahkan ke dasbor yang benar tanpa penundaan
      const user = jwtDecode(result.token);
      const dashboardUrl = user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
      navigate(dashboardUrl);

    } catch (err) {
      // Tangkap semua jenis error (koneksi, server, dll)
      console.error("Login gagal:", err);
      setError(err.message); // Tampilkan pesan error yang jelas ke pengguna
    } finally {
      // Apapun hasilnya, hentikan loading
      setIsLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-6">
        <h2 className="text-center mb-4">Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Alamat Email</label>
            <input
              type="email"
              className="form-control"
              id="email"
              name="email"
              onChange={handleChange}
              required
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              id="password"
              name="password"
              onChange={handleChange}
              required
            />
          </div>
          {/* Tombol akan nonaktif dan teksnya berubah saat loading */}
          <button type="submit" className="btn btn-primary w-100" disabled={isLoading}>
            {isLoading ? 'Memproses...' : 'Login'}
          </button>
        </form>
        {/* Pesan error akan ditampilkan di sini dengan warna merah */}
        {error && <div className="alert alert-danger mt-3">{error}</div>}
        <div className="text-center mt-3">
          <p>Belum punya akun? <Link to="/register">Daftar di sini</Link></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
