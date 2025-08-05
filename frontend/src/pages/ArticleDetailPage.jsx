// src/pages/ArticleDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const ArticleDetailPage = () => {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/articles/${slug}`)
      .then(response => {
        if (!response.ok) {
          throw new Error('Artikel tidak ditemukan.');
        }
        return response.json();
      })
      .then(data => {
        setArticle(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching article:', error);
        setError(error.message);
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return <p className="text-center">Memuat artikel...</p>;
  }

  if (error || !article) {
    return <p className="text-center text-danger">Error: {error || 'Artikel tidak dapat dimuat.'}</p>;
  }

  const imageUrl = article.featured_image_url || 'https://placehold.co/800x400/212529/FFF?text=BeritaKeren';

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <header className="text-center mb-4">
          <h1 className="mb-3">{article.title}</h1>
          <p className="text-muted">
            Oleh {article.author_name || 'Tim Redaksi'} | Kategori: {article.category}
          </p>
        </header>

        <img
          src={imageUrl}
          className="img-fluid rounded mb-4 article-featured-image"
          alt={article.title}
          // Terapkan posisi gambar dari data
          style={{ objectPosition: article.featured_image_position || 'center' }}
        />

        {article.content && <div className="article-content" dangerouslySetInnerHTML={{ __html: article.content }} />}
      </div>
    </div>
  );
};

export default ArticleDetailPage;
