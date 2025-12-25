import React, { useState } from 'react';
import { submitFeedback } from '../services/api';

const FeedbackModal = ({ userInfo, onClose, onSubmitSuccess }) => {
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!feedbackText.trim()) {
      setError('Пожалуйста, напишите отзыв');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await submitFeedback({
        text: feedbackText,
        rating: rating
      });

      onSubmitSuccess();
      onClose();
    } catch (error) {
      setError('Ошибка при отправке отзыва. Попробуйте еще раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" style={{ display: 'flex' }}>
      <div className="modal-content">
        <div className="modal-header">
          <h2><i className="fas fa-star"></i> Оставить отзыв</h2>
          <span className="close-modal" onClick={onClose}>&times;</span>
        </div>
        <div className="modal-body">
          <div className="user-info-badge">
            <i className="fas fa-user"></i>
            <span>{userInfo?.name || 'Пользователь'}</span>
          </div>

          {error && (
            <div className="alert alert-error">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Оцените наш сервис</label>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-btn ${star <= rating ? 'active' : ''}`}
                    onClick={() => setRating(star)}
                  >
                    <i className="fas fa-star"></i>
                  </button>
                ))}
              </div>
              <div className="rating-text">
                {rating === 5 && 'Отлично'}
                {rating === 4 && 'Хорошо'}
                {rating === 3 && 'Нормально'}
                {rating === 2 && 'Плохо'}
                {rating === 1 && 'Ужасно'}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="feedbackText">Ваш отзыв</label>
              <textarea
                id="feedbackText"
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Расскажите о вашем опыте использования AutoRate AI..."
                rows="5"
                required
                disabled={loading}
              />
              <small className="form-hint">Ваш отзыв поможет нам стать лучше!</small>
            </div>

            <div className="modal-actions">
              <button 
                type="button" 
                className="btn btn-outline"
                onClick={onClose}
                disabled={loading}
              >
                Отмена
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> Отправка...
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane"></i> Отправить отзыв
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;