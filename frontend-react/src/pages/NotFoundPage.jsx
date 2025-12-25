import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => {
  return (
    <div className="container">
      <div className="not-found">
        <h1>404</h1>
        <h2>Страница не найдена</h2>
        <p>Извините, запрашиваемая страница не существует.</p>
        <Link to="/" className="btn btn-primary">
          <i className="fas fa-home"></i> Вернуться на главную
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;