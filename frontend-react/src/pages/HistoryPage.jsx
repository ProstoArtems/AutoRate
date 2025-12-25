import React, { useState, useEffect } from 'react';
import { getProcessingHistory } from '../services/api';

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await getProcessingHistory();
      setHistory(data.history || []);
    } catch (error) {
      console.error('Ошибка загрузки истории:', error);
    } finally {
      setLoading(false);
    }
  };

  const getClassColor = (damageClass) => {
    switch(damageClass) {
      case 'minor': return '#4caf50';
      case 'moderate': return '#ff9800';
      case 'severe': return '#f44336';
      default: return '#9e9e9e';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Загрузка истории...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2><i className="fas fa-history"></i> История оценок</h2>
      </div>

      <div className="history-container">
        {history.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-clipboard-list"></i>
            <h3>История оценок пуста</h3>
            <p>Здесь будут отображаться результаты ваших анализов</p>
          </div>
        ) : (
          <div className="history-list">
            {history.map((item, index) => (
              <div key={item.id || index} className="history-card">
                <div className="history-card-header">
                  <div className="history-filename">{item.filename}</div>
                  <div className="history-date">{formatDate(item.date)}</div>
                </div>
                <div className="history-card-body">
                  <div 
                    className="damage-class-badge" 
                    style={{ backgroundColor: getClassColor(item.damage_class) }}
                  >
                    {item.damage_label || 'Не определено'}
                  </div>
                  <div className="confidence-info">
                    Уверенность: {(item.confidence * 100).toFixed(1)}%
                  </div>
                </div>
                <div className="history-card-footer">
                  <div className="history-status">
                    <i className="fas fa-check-circle"></i> Завершено
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;