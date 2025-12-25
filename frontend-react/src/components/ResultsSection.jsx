import React from 'react';

const ResultsSection = ({ result, onNewAnalysis }) => {
  const classification = result.damage_classification || {};
  const damageClass = classification.class || 'moderate';
  const label = classification.label || 'Степень повреждений';
  const confidence = classification.confidence || 0;
  
  // Цвета для разных классов
  const getClassColor = (damageClass) => {
    switch(damageClass) {
      case 'minor': return '#4caf50'; // Зеленый
      case 'moderate': return '#ff9800'; // Оранжевый
      case 'severe': return '#f44336'; // Красный
      default: return '#9e9e9e';
    }
  };
  
  // Иконки для классов
  const getClassIcon = (damageClass) => {
    switch(damageClass) {
      case 'minor': return 'fa-check-circle';
      case 'moderate': return 'fa-exclamation-triangle';
      case 'severe': return 'fa-exclamation-circle';
      default: return 'fa-question-circle';
    }
  };
  
  // Описания для классов
  const getClassDescription = (damageClass) => {
    switch(damageClass) {
      case 'minor': return 'Автомобиль имеет незначительные повреждения.';
      case 'moderate': return 'Автомобиль имеет средние повреждения.';
      case 'severe': return 'Автомобиль имеет серьезные повреждения.';
      default: return 'Степень повреждений определена.';
    }
  };
  
  return (
    <div className="result-area">
      <div className="result-header">
        <h3><i className="fas fa-chart-bar"></i> Результаты анализа повреждений</h3>
      </div>
      
      <div className="classification-card">
        <div className="classification-badge" style={{ backgroundColor: getClassColor(damageClass) }}>
          <div className="badge-content">
            <div className="badge-title">{label}</div>
            <div className="badge-class">Класс: {damageClass}</div>
          </div>
        </div>
        
        <div className="confidence-display">
          <div className="confidence-header">
            <span className="confidence-label">Уверенность модели:</span>
            <span className="confidence-value">{(confidence * 100).toFixed(1)}%</span>
          </div>
          <div className="confidence-bar">
            <div 
              className="confidence-fill" 
              style={{ 
                width: `${confidence * 100}%`,
                backgroundColor: getClassColor(damageClass)
              }}
            ></div>
          </div>
          <div className="confidence-help">
            <small>Уверенность модели в правильности классификации</small>
          </div>
        </div>
        
        <div className="classification-details">
          <h4><i className="fas fa-info-circle"></i> Подробная информация:</h4>
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">Класс повреждений:</span>
              <span className="detail-value">{damageClass}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Описание:</span>
              <span className="detail-value">{label}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Уверенность:</span>
              <span className="detail-value">{(confidence * 100).toFixed(3)}%</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Рекомендации:</span>
              <span className="detail-value">{getClassDescription(damageClass)}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="result-actions">
        <button className="btn btn-outline" onClick={onNewAnalysis}>
          <i className="fas fa-redo"></i> Новый анализ
        </button>
        <div className="result-note">
          <small><i className="fas fa-lightbulb"></i> Результаты сохранены в истории</small>
        </div>
      </div>
    </div>
  );
};

export default ResultsSection;