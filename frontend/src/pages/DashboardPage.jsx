// src/pages/DashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const [myArticles, setMyArticles] = useState([]);
  const { token } = useAuth();

  // Fungsi untuk mengambil artikel dari server
  const fetchMyArticles = async () => {
    if (!token) return;
    try {
      const response = await fetch('/api/my-articles', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) {
        setMyArticles(data);
      } else {
        console.error("Gagal memuat artikel:", data.message);
      }
    } catch (error) {
      console.error('Error koneksi saat mengambil artikel:', error);
    }
  };

  useEffect(() => {
    fetchMyArticles();
  }, [token]);

  // Fungsi untuk menghapus artikel
  const handleDelete = async (articleId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus artikel ini?')) {
      return;
    }
    try {
      const response = await fetch(`/api/articles/${articleId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        alert('Artikel berhasil dihapus.');
        // Ambil ulang daftar artikel terbaru dari server
        fetchMyArticles();
      } else {
        const result = await response.json();
        alert(`Gagal menghapus: ${result.message}`);
      }
    } catch (error) {
      alert('Terjadi kesalahan koneksi saat menghapus.');
    }
  };

  return (
    <div className="container">
      <header className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Dasbor Jurnalis</h2>
          <p className="lead">Kelola artikel Anda di sini.</p>
        </div>
        <Link to="/tulis-artikel" className="btn btn-primary">
          <i className="bi bi-plus-lg"></i> Tulis Artikel Baru
        </Link>
      </header>
      <main>
        {myArticles.length > 0 ? (
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {myArticles.map(article => (
                <tr key={article.id}>
                  <td>{article.title}</td>
                  <td><span className="badge bg-secondary">{article.status}</span></td>
                  <td>
                    {/* UBAH TOMBOL INI MENJADI LINK */}
                    <Link to={`/edit-artikel/${article.slug}`} className="btn btn-sm btn-warning me-2">
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(article.id)}
                      className="btn btn-sm btn-danger"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Anda belum menulis artikel apa pun.</p>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;