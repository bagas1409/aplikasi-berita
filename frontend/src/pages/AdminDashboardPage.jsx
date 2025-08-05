// src/pages/AdminDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const AdminDashboardPage = () => {
  const [allArticles, setAllArticles] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const { token } = useAuth();

  const fetchData = async () => {
    if (!token) return;
    try {
      const [articlesRes, usersRes] = await Promise.all([
        fetch('/api/admin/articles', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const articlesData = await articlesRes.json();
      const usersData = await usersRes.json();
      if (articlesRes.ok) setAllArticles(articlesData);
      if (usersRes.ok) setAllUsers(usersData);
    } catch (error) {
      console.error('Gagal memuat data admin:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ isActive: newStatus })
      });
      if (response.ok) fetchData();
      else alert('Gagal mengubah status pengguna.');
    } catch (error) {
      alert('Error koneksi saat mengubah status pengguna.');
    }
  };

  const handleUserDelete = async (userId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus pengguna ini secara permanen?')) return;
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) fetchData();
      else {
        const result = await response.json();
        alert(`Gagal menghapus: ${result.message}`);
      }
    } catch (error) {
      alert('Error koneksi saat menghapus pengguna.');
    }
  };

  const handleArticleStatusChange = async (articleId, newStatus) => {
    try {
      const response = await fetch(`/api/admin/articles/${articleId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) fetchData();
      else alert('Gagal mengubah status artikel.');
    } catch (error) {
      alert('Error koneksi saat mengubah status artikel.');
    }
  };

  const handleFeature = async (articleId) => {
    try {
      const response = await fetch(`/api/admin/articles/${articleId}/feature`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) fetchData();
      else alert('Gagal menjadikan artikel unggulan.');
    } catch (error) {
      alert('Error koneksi saat menjadikan unggulan.');
    }
  };

  return (
    <div className="container">
      <header className="text-center mb-5">
        <h2>Dasbor Admin</h2>
        <p className="lead">Kelola pengguna dan semua artikel di sini.</p>
      </header>
      <main>
        <h4 className="mb-3">Manajemen Pengguna</h4>
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>Nama Lengkap</th>
                <th>Email</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {allUsers.filter(u => u.role !== 'ADMIN').map(user => (
                <tr key={user.id}>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td><span className={`badge bg-${user.isActive ? 'success' : 'danger'}`}>{user.isActive ? 'Aktif' : 'Tidak Aktif'}</span></td>
                  <td>
                    {user.isActive ? (
                      <button onClick={() => handleUserStatusChange(user.id, false)} className="btn btn-sm btn-outline-warning">Nonaktifkan</button>
                    ) : (
                      <button onClick={() => handleUserStatusChange(user.id, true)} className="btn btn-sm btn-outline-success">Aktifkan</button>
                    )}
                    <button onClick={() => handleUserDelete(user.id)} className="btn btn-sm btn-danger ms-2">Hapus</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h4 className="mt-5 mb-3">Manajemen Artikel</h4>
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Penulis</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {allArticles.map(article => (
                <tr key={article.id}>
                  <td>{article.title}</td>
                  <td>{article.author_name}</td>
                  <td>
                    <span className={`badge bg-${article.status === 'PUBLISHED' ? 'success' : 'secondary'}`}>{article.status}</span>
                    {article.is_featured && <span className="badge bg-info ms-2">Unggulan</span>}
                  </td>
                  <td>
                    {article.status !== 'PUBLISHED' && (
                      <button onClick={() => handleArticleStatusChange(article.id, 'PUBLISHED')} className="btn btn-sm btn-success me-2">Setujui</button>
                    )}
                    {article.status === 'PUBLISHED' && (
                      <button onClick={() => handleArticleStatusChange(article.id, 'DRAFT')} className="btn btn-sm btn-secondary me-2">Tarik</button>
                    )}
                    {article.status === 'PUBLISHED' && !article.is_featured && (
                      <button onClick={() => handleFeature(article.id)} className="btn btn-sm btn-info">Unggulkan</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboardPage;
