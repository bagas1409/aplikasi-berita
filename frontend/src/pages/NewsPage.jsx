// src/pages/NewsPage.jsx
import React from 'react';
import ArticleList from '../components/ArticleList';

const NewsPage = () => {
  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <header className="text-center mb-4">
          <h2>Semua Berita</h2>
          <p className="text-muted">Ikuti perkembangan berita terkini di sini.</p>
        </header>
        <main>
          <ArticleList />
        </main>
      </div>
    </div>
  );
};

export default NewsPage;