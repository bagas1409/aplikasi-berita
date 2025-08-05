// src/components/ArticleList.jsx
import React, { useState, useEffect } from 'react';
import ArticleCard from './ArticleCard';

const ArticleList = ({ category }) => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = category
      ? `/api/articles?category=${category}`
      : '/api/articles';

    fetch(url)
      .then(response => response.json())
      .then(data => {
        // Pastikan data yang diterima adalah array
        if (Array.isArray(data)) {
          setArticles(data);
        } else {
          setArticles([]); // Jika bukan array, set ke array kosong
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching articles:', error);
        setLoading(false);
      });

  }, [category]);

  if (loading) {
    return <p className="text-center">Memuat artikel...</p>;
  }

  return (
    <div className="row">
      {/* Pastikan articles adalah array dan tidak kosong */}
      {Array.isArray(articles) && articles.length > 0 ? (
        articles.map(article => (
          <ArticleCard key={article.id} article={article} />
        ))
      ) : (
        <p className="text-center">Tidak ada artikel yang ditemukan.</p>
      )}
    </div>
  );
};

export default ArticleList;