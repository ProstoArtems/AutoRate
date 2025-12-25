import React, { useState, useEffect } from 'react';
import UploadSection from '../components/UploadSection';
import ResultsSection from '../components/ResultsSection';
import ReviewsSection from '../components/ReviewsSection';
import { getReviews } from '../services/api';

const HomePage = ({ isAuthenticated }) => {
  const [classificationResult, setClassificationResult] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReviews = async () => {
    try {
      setLoading(true);
      const data = await getReviews();
      
      // Проверяем и устанавливаем данные
      if (data && data.reviews && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      } else {
        setReviews([]);
      }
    } catch (error) {
      // В случае ошибки устанавливаем пустой массив
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleClassificationComplete = (result) => {
    setClassificationResult(result);
  };

  const handleNewAnalysis = () => {
    setClassificationResult(null);
  };

  return (
    <>
      <section className="main-section">
        <div className="container">
          <div className="main-content2">
            <h2>Загрузите фото автомобиля</h2>
            <p className="main-description">
              Загрузите фото автомобиля, и AutoRate AI оценит степень повреждений за несколько секунд.
            </p>
            
            <UploadSection 
              onClassificationComplete={handleClassificationComplete}
              isAuthenticated={isAuthenticated}
            />
            
            {classificationResult && (
              <ResultsSection 
                result={classificationResult}
                onNewAnalysis={handleNewAnalysis}
              />
            )}
          </div>
        </div>
      </section>

      <ReviewsSection reviews={reviews} loading={loading} />
    </>
  );
};

export default HomePage;