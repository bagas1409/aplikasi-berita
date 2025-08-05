import React from 'react';
import { Link } from 'react-router-dom';

const ArticleCard = ({ article }) => {
  const detailUrl = `/artikel/${article.slug}`;
  // Fallback jika artikel tidak punya gambar
  const imageUrl = article.featured_image_url || 'https://via.placeholder.com/400x250';



  return (
    <div className="col-md-4 mb-4">
      <Link to={detailUrl} className="text-decoration-none text-dark">
        <div className="card h-100">
        <img src={imageUrl} className="card-img-top" alt={article.title} style={{ height: '200px', objectFit: 'cover' }} />
        <div className="card-body d-flex flex-column">
            <h5 className="card-title">{article.title}</h5>
            <p className="card-text text-muted small">
              Oleh {article.author_name}
            </p>
            <span className="badge bg-primary align-self-start">{article.category}</span>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ArticleCard;