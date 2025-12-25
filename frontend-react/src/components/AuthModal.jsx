import React, { useState } from 'react';
import { login, register } from '../services/api';

const AuthModal = ({ mode, onClose, onSwitchMode, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      
      if (mode === 'login') {
        response = await login(email, password);
      } else {
        if (!name.trim()) {
          throw new Error('Введите инициалы');
        }
        response = await register(email, password, name);
      }

      const token = response.access_token;
      
      const userData = {
        email,
        name: mode === 'register' ? name : email.split('@')[0]
      };

      onSuccess(token, userData);
      
    } catch (error) {
      setError(error.message || 'Произошла ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" style={{ display: 'flex' }}>
      <div className="modal-content">
        <div className="modal-header">
          <h2>{mode === 'login' ? 'Вход в систему' : 'Регистрация'}</h2>
          <span className="close-modal" onClick={onClose}>&times;</span>
        </div>
        <div className="modal-body">
          {error && (
            <div className="alert alert-error">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="authName">Инициалы</label>
                <input
                  type="text"
                  id="authName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ваши инициалы "
                  required
                  disabled={loading}
                />
              </div>
            )}
            
            <div className="form-group">
              <label htmlFor="authEmail">Email</label>
              <input
                type="email"
                id="authEmail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ваш email"
                required
                disabled={loading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="authPassword">Пароль</label>
              <input
                type="password"
                id="authPassword"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ваш пароль"
                required
                disabled={loading}
                minLength={6}
              />
              {mode === 'register' && (
                <small className="form-hint">Минимум 6 символов</small>
              )}
            </div>
            
            <button 
              type="submit" 
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Загрузка...
                </>
              ) : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
            </button>
          </form>
          
          <div className="auth-switch">
            <p 
              onClick={() => onSwitchMode(mode === 'login' ? 'register' : 'login')}
              style={{ cursor: 'pointer', color: 'var(--primary-color)' }}
            >
              {mode === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;