import React, { useState } from 'react';
import { sendSupportRequest } from '../services/api';  // Добавляем импорт

const SupportModal = ({ userInfo, onClose, onSubmitSuccess }) => {
  const [email, setEmail] = useState(userInfo?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setError('Пожалуйста, укажите email для обратной связи');
      return;
    }

    if (!subject.trim()) {
      setError('Пожалуйста, укажите тему обращения');
      return;
    }

    if (!message.trim()) {
      setError('Пожалуйста, опишите вашу проблему');
      return;
    }

    // Валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Пожалуйста, введите корректный email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Используем реальный API запрос
      await sendSupportRequest(email, subject, message);
      
      onSubmitSuccess();
      onClose();
    } catch (error) {
      setError(error.message || 'Ошибка при отправке обращения. Попробуйте еще раз.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" style={{ display: 'flex' }}>
      <div className="modal-content">
        <div className="modal-header">
          <h2><i className="fas fa-headset"></i> Обращение в поддержку</h2>
          <span className="close-modal" onClick={onClose}>&times;</span>
        </div>
        <div className="modal-body">
          <p className="modal-description">
            Опишите вашу проблему, и наша служба поддержки свяжется с вами в ближайшее время.
          </p>

          {error && (
            <div className="alert alert-error">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="supportEmail">Email для обратной связи</label>
              <input
                type="email"
                id="supportEmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ваш email"
                required
                disabled={loading || !!userInfo?.email}
              />
              {userInfo?.email && (
                <small className="form-hint">Email взят из вашего профиля</small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="supportSubject">Тема обращения</label>
              <input
                type="text"
                id="supportSubject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Например: Проблема с загрузкой фото"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="supportMessage">Описание проблемы</label>
              <textarea
                id="supportMessage"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Подробно опишите вашу проблему..."
                rows="5"
                required
                disabled={loading}
              />
              <small className="form-hint">
                Чем подробнее вы опишете проблему, тем быстрее мы сможем помочь
              </small>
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
                    <i className="fas fa-paper-plane"></i> Отправить обращение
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

export default SupportModal;