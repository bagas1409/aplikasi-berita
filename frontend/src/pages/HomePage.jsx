// src/pages/HomePage.jsx
import React, { useState, useEffect } from 'react';

const HomePage = () => {
  const [featuredArticle, setFeaturedArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/articles/featured')
      .then(response => response.json())
      .then(data => {
        setFeaturedArticle(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Gagal mengambil artikel unggulan:', error);
        setLoading(false);
      });
  }, []);

  const renderContent = () => {
    if (loading) {
      return <p className="text-center">Memuat berita utama...</p>;
    }

    if (!featuredArticle) {
      return <p className="text-center">Saat ini tidak ada berita untuk ditampilkan.</p>;
    }

    return (
      <div>
        <h1 className="mb-3">{featuredArticle.title}</h1>
        <p className="text-muted">
          Oleh {featuredArticle.author_name || 'Tim Redaksi'} | Kategori: {featuredArticle.category}
        </p>
        <img
          src={featuredArticle.featured_image_url || 'https://placehold.co/800x400/212529/FFF?text=BeritaKeren'}
          className="img-fluid rounded mb-4 article-featured-image"
          alt={featuredArticle.title}
          // Terapkan posisi gambar dari data
          style={{ objectPosition: featuredArticle.featured_image_position || 'center' }}
        />
        {featuredArticle.content && <div className="article-content" dangerouslySetInnerHTML={{ __html: featuredArticle.content }} />}
      </div>
    );
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <header className="text-center mb-5">
          <h1>Berita Utama Hari Ini</h1>
        </header>
        <main>
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default HomePage;
