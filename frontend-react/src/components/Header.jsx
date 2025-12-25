import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Header = ({ isAuthenticated, userInfo, onLoginClick, onRegisterClick, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <h1>
              <i className="fas fa-car-crash"></i> 
              <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                AutoRate AI
              </Link>
            </h1>
          </div>
          <nav className="nav">
            {!isAuthenticated ? (
              <div className="auth-buttons">
                <button onClick={onLoginClick} className="btn btn-in">Войти</button>
                <button onClick={onRegisterClick} className="btn btn-reg">Зарегистрироваться</button>
              </div>
            ) : (
              <div className="profile-menu">
                <div className="user-name">{userInfo?.name || 'Пользователь'}</div>
                <div className="dropdown-menu">
                  <Link to="/history" className="dropdown-item">
                    <i className="fas fa-history"></i> История оценок
                  </Link>
                  <button onClick={handleLogout} className="dropdown-item">
                    <i className="fas fa-sign-out-alt"></i> Выйти
                  </button>
                </div>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;