import React from 'react';

const Footer = ({ 
  isAuthenticated, 
  userInfo, 
  onFeedbackClick, 
  onSupportClick 
}) => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-card">
            <h3>Контакты</h3>
            <div className="contact-item">
              <div className="contact-icon">
                <i className="fas fa-envelope"></i>
              </div>
              <div className="contact-info">
                <div className="contact-label">Email</div>
                <div className="contact-value">mail@autorate.ru</div>
              </div>
            </div>
            <div className="contact-item">
              <div className="contact-icon">
                <i className="fas fa-phone"></i>
              </div>
              <div className="contact-info">
                <div className="contact-label">Телефон</div>
                <div className="contact-value">+7 123 456-78-90</div>
              </div>
            </div>
            <div className="contact-item">
              <div className="contact-icon">
                <i className="fas fa-address-card"></i>
              </div>
              <div className="contact-info">
                <div className="contact-label">Адрес</div>
                <div className="contact-value">Москва, ул. Тверская, д. 1</div>
              </div>
            </div>
          </div>
          
          <div className="footer-card">
            <h3>Ваше мнение важно</h3>
            <button 
              onClick={onFeedbackClick} 
              className="btn btn-primary"
            >
              <i className="fas fa-pen"></i> Оставить отзыв
            </button>
            <p className="footer-card-hint">
            </p>
          </div>
          
          <div className="footer-card">
            <h3>Нужна помощь?</h3>
            <button 
              onClick={onSupportClick} 
              className="btn btn-outline"
            >
              <i className="fas fa-headset"></i> Написать в поддержку
            </button>
          </div>
        </div>
        
        <div className="footer-bottom">
          <div className="footer-copyright">
            &copy; 2025 AutoRate AI. Все права защищены.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;