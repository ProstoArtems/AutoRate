import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import FeedbackModal from './components/FeedbackModal';
import SupportModal from './components/SupportModal';
import HomePage from './pages/HomePage';
import HistoryPage from './pages/HistoryPage';
import NotFoundPage from './pages/NotFoundPage';
import PrivateRoute from './components/PrivateRoute';
import { verifyToken, getCurrentUser } from './services/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Состояния для модальных окон
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  
  const [authMode, setAuthMode] = useState('login');

  // Проверяем авторизацию при загрузке
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      
      if (token) {
        try {
          await verifyToken();
          const userData = await getCurrentUser();
          setIsAuthenticated(true);
          setUserInfo(userData);
        } catch (error) {
          console.error('Ошибка проверки токена:', error);
          localStorage.removeItem('access_token');
          localStorage.removeItem('user_info');
          setIsAuthenticated(false);
          setUserInfo(null);
        }
      }
      
      setLoading(false);
    };
    
    checkAuth();
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('access_token', token);
    localStorage.setItem('user_info', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUserInfo(userData);
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_info');
    setIsAuthenticated(false);
    setUserInfo(null);
  };

  const openAuthModal = (mode) => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  // Обработчики для модальных окон
  const handleFeedbackClick = () => {
    if (!isAuthenticated) {
      openAuthModal('login');
      return;
    }
    setShowFeedbackModal(true);
  };

  const handleSupportClick = () => {
    setShowSupportModal(true);
  };

  const handleModalSuccess = (message) => {
    alert(message || 'Спасибо! Ваше обращение принято.');
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Загрузка...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Header 
          isAuthenticated={isAuthenticated}
          userInfo={userInfo}
          onLoginClick={() => openAuthModal('login')}
          onRegisterClick={() => openAuthModal('register')}
          onLogout={handleLogout}
        />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage isAuthenticated={isAuthenticated} />} />
            <Route 
              path="/history" 
              element={
                <PrivateRoute isAuthenticated={isAuthenticated}>
                  <HistoryPage />
                </PrivateRoute>
              } 
            />
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </main>

        <Footer 
          onFeedbackClick={handleFeedbackClick}
          onSupportClick={handleSupportClick}
          isAuthenticated={isAuthenticated}
        />

        {/* Модальное окно авторизации */}
        {showAuthModal && (
          <AuthModal
            mode={authMode}
            onClose={() => setShowAuthModal(false)}
            onSwitchMode={(mode) => setAuthMode(mode)}
            onSuccess={handleLogin}
          />
        )}

        {/* Модальное окно отзыва */}
        {showFeedbackModal && (
          <FeedbackModal
            userInfo={userInfo}
            onClose={() => setShowFeedbackModal(false)}
            onSubmitSuccess={() => handleModalSuccess('Спасибо за ваш отзыв! Он поможет нам стать лучше.')}
          />
        )}

        {/* Модальное окно поддержки */}
        {showSupportModal && (
          <SupportModal
            userInfo={userInfo}
            onClose={() => setShowSupportModal(false)}
            onSubmitSuccess={() => handleModalSuccess('Ваше обращение отправлено в службу поддержки. Мы ответим вам в течение 24 часов.')}
          />
        )}
      </div>
    </Router>
  );
}

export default App;