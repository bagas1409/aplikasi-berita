import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RichTextEditor from '../components/RichTextEditor'; // <-- Impor editor baru kita

const EditArticlePage = () => {
  const { slug } = useParams();
  const [articleId, setArticleId] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState(''); // Ini akan tetap menyimpan HTML
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { token } = useAuth();
  const navigate = useNavigate();

  // Langkah 1: Ambil data kategori dan artikel secara bersamaan
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Ambil kedua data secara paralel untuk efisiensi
        const [categoriesRes, articleRes] = await Promise.all([
          fetch('/api/categories'),
          fetch(`/api/articles/${slug}`)
        ]);

        if (!categoriesRes.ok || !articleRes.ok) {
          throw new Error('Gagal memuat data untuk diedit.');
        }

        const categoriesData = await categoriesRes.json();
        const articleData = await articleRes.json();

        // Set state setelah semua data berhasil diambil
        if (Array.isArray(categoriesData)) {
          setCategories(categoriesData);
        }

        if (articleData) {
          setArticleId(articleData.id);
          setTitle(articleData.title);
          setContent(articleData.content);

          // Cocokkan kategori artikel dengan daftar kategori yang sudah ada
          const currentCategory = categoriesData.find(cat => cat.name === articleData.category);
          if (currentCategory) {
            setCategoryId(currentCategory.id);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setMessage(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [slug]); // Hanya bergantung pada slug, tidak akan menyebabkan render ulang berlebih

  // Fungsi untuk menangani upload gambar dari toolbar editor
  const imageHandler = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      const formData = new FormData();
      formData.append('image', file);
      try {
        const response = await fetch('/api/upload-image', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: formData,
        });
        const result = await response.json();
        if (response.ok) {
          const quill = quillRef.current.getEditor();
          const range = quill.getSelection(true);
          quill.insertEmbed(range.index, 'image', result.url);
        }
      } catch (error) {
        setMessage('Error koneksi saat mengunggah gambar.');
      }
    };
  };

  // Konfigurasi toolbar untuk editor
  const modules = {
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike', 'blockquote'],
        [{'list': 'ordered'}, {'list': 'bullet'}],
        ['link', 'image'],
        ['clean']
      ],
      handlers: { image: imageHandler }
    }
  };

  // Fungsi untuk mengirim perubahan ke server
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('Menyimpan perubahan...');
    const selectedCategory = categories.find(cat => cat.id === parseInt(categoryId));

    try {
      const response = await fetch(`/api/articles/${articleId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content, category: selectedCategory.name })
      });

      if (response.ok) {
        setMessage('Artikel berhasil diperbarui!');
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        const result = await response.json();
        setMessage(`Gagal: ${result.message}`);
      }
    } catch (error) {
      setMessage('Terjadi error koneksi.');
    }
  };

  if (isLoading) return <p className="text-center">Memuat artikel...</p>;

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <h2 className="text-center mb-4">Edit Artikel</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="title" className="form-label">Judul Artikel</label>
              <input type="text" className="form-control" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="mb-3">
              <label htmlFor="category" className="form-label">Kategori</label>
              <select id="category" className="form-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                {categories.map(cat => (<option key={cat.id} value={cat.id}>{cat.name}</option>))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">Isi Konten</label>
              {/* GANTI REACTQUILL DENGAN EDITOR BARU KITA */}
              <RichTextEditor
                content={content}
                onContentChange={setContent}
              />
            </div>
            <button type="submit" className="btn btn-primary mt-3">Simpan Perubahan</button>
          </form>
          {message && <div className="alert alert-info mt-3">{message}</div>}
        </div>
      </div>
    </div>
  );
};

export default EditArticlePage;
