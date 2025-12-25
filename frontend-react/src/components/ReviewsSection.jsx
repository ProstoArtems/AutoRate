import React from 'react';

const ReviewsSection = ({ reviews, loading }) => {
  if (loading) {
    return (
      <section className="reviews-section">
        <div className="container2">
          <h2 className="section-title">Отзывы наших пользователей</h2>
          <div className="loading-spinner">
            <i className="fas fa-spinner fa-spin"></i>
            <p>Загрузка отзывов...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="reviews-section">
      <div className="container2">
        <h2 className="section-title">Отзывы наших пользователей</h2>
        <div className="reviews-container">
          {reviews.map((review, index) => (
            <div key={index} className="review-card">
              <div className="review-header">
                <div className="review-author">{review.name}</div>
              </div>
              <p className="review-text">{review.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;