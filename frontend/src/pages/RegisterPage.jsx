import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const RegisterPage = () => {
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [showProcessing, setShowProcessing] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowProcessing(true); // Tampilkan notifikasi "sedang diproses"
    setTimeout(() => setShowProcessing(false), 3000); // Hilangkan setelah 3 detik

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const result = await response.json();
      setMessage(result.message); // Tampilkan pesan dari server
    } catch (error) {
      setMessage('Terjadi error. Coba lagi.');
    }
  };
  return (
<div className="row justify-content-center">
      <div className="col-lg-6">
        {/* Notifikasi sementara */}
        {showProcessing && (
          <div className="alert alert-warning text-center">
            Sedang diproses...
          </div>
        )}
        <h2 className="text-center mb-4">Daftar Akun Jurnalis</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="fullName" className="form-label">Nama Lengkap</label>
            <input
              type="text"
              className="form-control"
              id="fullName"
              name="fullName"
              onChange={handleChange}
              required
            />
          </div>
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
          <button type="submit" className="btn btn-primary w-100">Daftar</button>
        </form>
        {message && <div className="alert alert-info mt-3">{message}</div>}
        <div className="text-center mt-3">
          <p>Sudah punya akun? <Link to="/login">Masuk di sini</Link></p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;