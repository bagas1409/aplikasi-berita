// src/pages/CreateArticlePage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from 'jwt-decode';
import RichTextEditor from '../components/RichTextEditor';

const CreateArticlePage = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [imagePosition, setImagePosition] = useState('center');
  const [message, setMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  // Mengambil daftar kategori dari server
  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
          setCategoryId(data[0].id);
        }
      })
      .catch(error => console.error("Gagal memuat kategori:", error));
  }, []);

  // Fungsi untuk upload gambar utama
  const handleFeaturedImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('image', file);
    setIsUploading(true);
    setMessage('Mengunggah gambar utama...');
    try {
      const response = await fetch('/api/upload-image', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      const result = await response.json();
      if (response.ok) {
        setFeaturedImageUrl(result.url);
        setMessage('Gambar utama berhasil diunggah!');
      } else {
        setMessage(`Gagal unggah: ${result.message}`);
      }
    } catch (error) {
      setMessage('Error koneksi saat mengunggah gambar.');
    } finally {
      setIsUploading(false);
    }
  };

  // Fungsi untuk mengirim artikel ke server
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Menyimpan artikel...');
    const selectedCategory = categories.find(cat => cat.id === parseInt(categoryId));

    try {
      const response = await fetch('/api/articles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          content,
          featured_image_url: featuredImageUrl,
          category: selectedCategory.name,
          featured_image_position: imagePosition
        })
      });

      if (!response.ok) {
        const errorResult = await response.json();
        throw new Error(errorResult.message || 'Gagal menyimpan artikel.');
      }

      setMessage('Artikel berhasil disimpan! Mengarahkan ke dasbor...');
      const user = jwtDecode(token);
      const dashboardUrl = user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard';
      setTimeout(() => navigate(dashboardUrl), 1500);

    } catch (error) {
      setMessage(`Terjadi kesalahan: ${error.message}`);
    }
  };

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <h2 className="text-center mb-4">Tulis Artikel Baru</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="title" className="form-label">Judul Artikel</label>
              <input type="text" className="form-control" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>

            <div className="mb-3">
              <label htmlFor="featuredImage" className="form-label">Gambar Utama (Foto Sampul)</label>
              <input type="file" className="form-control" id="featuredImage" onChange={handleFeaturedImageUpload} />

              {featuredImageUrl && (
                <div className="mt-3">
                  <div style={{ width: '100%', height: '250px', overflow: 'hidden', border: '1px solid #ccc', backgroundColor: '#e9ecef' }}>
                    <img
                      src={featuredImageUrl}
                      alt="Pratinjau Sampul"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: imagePosition }}
                    />
                  </div>
                  <div className="btn-group mt-2" role="group">
                    <button type="button" onClick={() => setImagePosition('top')} className={`btn btn-sm btn-outline-secondary ${imagePosition === 'top' ? 'active' : ''}`}>Atas</button>
                    <button type="button" onClick={() => setImagePosition('center')} className={`btn btn-sm btn-outline-secondary ${imagePosition === 'center' ? 'active' : ''}`}>Tengah</button>
                    <button type="button" onClick={() => setImagePosition('bottom')} className={`btn btn-sm btn-outline-secondary ${imagePosition === 'bottom' ? 'active' : ''}`}>Bawah</button>
                  </div>
                </div>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="category" className="form-label">Kategori</label>
              <select id="category" className="form-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                <option value="" disabled>Pilih Kategori...</option>
                {categories.map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Isi Konten</label>
              <RichTextEditor
                content={content}
                onContentChange={setContent}
              />
            </div>

            <button type="submit" className="btn btn-primary mt-3" disabled={isUploading}>
              {isUploading ? 'Menunggu Gambar...' : 'Simpan Artikel'}
            </button>
          </form>
          {message && <div className="alert alert-info mt-3">{message}</div>}
        </div>
      </div>
    </div>
  );
};

export default CreateArticlePage;
