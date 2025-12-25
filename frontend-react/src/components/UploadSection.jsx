import React, { useState, useRef } from 'react';
import { uploadImage } from '../services/api';

const UploadSection = ({ onClassificationComplete, isAuthenticated }) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = () => {
    if (!isAuthenticated) {
      alert('Для загрузки фото необходимо войти в систему');
      return;
    }
    fileInputRef.current.click();
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    
    if (!file.type.match('image.*')) {
      alert('Пожалуйста, загрузите изображение (JPG, PNG)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('Размер файла не должен превышать 10 МБ');
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const result = await uploadImage(file);
      setProgress(100);
      
      setTimeout(() => {
        setUploading(false);
        onClassificationComplete(result);
      }, 500);
    } catch (error) {
      setUploading(false);
      alert('Ошибка при загрузке файла. Пожалуйста, попробуйте еще раз.');
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (!isAuthenticated) {
      alert('Для загрузки фото необходимо войти в систему');
      return;
    }
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  return (
    <div className="upload-section">
      <div 
        className={`upload-area ${dragActive ? 'drag-active' : ''}`} 
        onClick={handleFileSelect}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <div className="upload-icon">
          <i className="fas fa-cloud-upload-alt"></i>
        </div>
        <h3>Перетащите фото сюда</h3>
        <p>Или</p>
        <button className="btn btn-choose">Выбрать файлы</button>
        <input 
          type="file" 
          ref={fileInputRef}
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => handleFileUpload(e.target.files)}
        />
        <p className="upload-hint">Поддерживаемые форматы: JPG, PNG, размером до 10 МБ</p>
        {!isAuthenticated && (
          <p className="upload-warning">
            <i className="fas fa-exclamation-triangle"></i> Требуется авторизация
          </p>
        )}
      </div>

      {uploading && (
        <div className="upload-progress">
          <div className="progress-header">
            <h3>Анализ изображения</h3>
            <div className="progress-percent">{Math.round(progress)}%</div>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <p className="progress-note">AutoRate AI оценивает степень повреждений...</p>
        </div>
      )}
    </div>
  );
};

export default UploadSection;