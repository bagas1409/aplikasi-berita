// src/pages/EdukasiPage.jsx
import React from 'react';
import ArticleList from '../components/ArticleList';

const EdukasiPage = () => {
  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <header className="text-center mb-4">
          <h2>Artikel Edukasi</h2>
          <p className="text-muted">Kumpulan tips & trik untuk menambah wawasan Anda.</p>
        </header>
        <main>
          <ArticleList category="Edukasi" />
        </main>
      </div>
    </div>
  );
};

export default EdukasiPage;