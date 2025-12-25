const API_BASE_URL = 'http://localhost:8000/api';

// Функции для работы с токенами
const getToken = () => localStorage.getItem('access_token');

const authFetch = async (url, options = {}) => {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const response = await fetch(url, {
    ...options,
    headers,
  });
  
  if (response.status === 401) {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_info');
    window.location.href = '/';
    return Promise.reject(new Error('Сессия истекла'));
  }
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || 'Ошибка запроса');
  }
  
  return response.json();
};

// Регистрация
export const register = async (email, password, name) => {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ email, password, name }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Ошибка регистрации');
  }
  
  return response.json();
};

// Вход
export const login = async (email, password) => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ email, password }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Неверный email или пароль');
  }
  
  return response.json();
};

// Проверка токена
export const verifyToken = async () => {
  try {
    const response = await authFetch(`${API_BASE_URL}/verify`);
    return response;
  } catch (error) {
    throw new Error('Токен невалиден');
  }
};

// Получение информации о пользователе
export const getCurrentUser = async () => {
  try {
    const response = await authFetch(`${API_BASE_URL}/me`);
    return response;
  } catch (error) {
    throw error;
  }
};

// Загрузка изображения
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const token = getToken();
  
  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Ошибка загрузки');
  }
  
  return response.json();
};

// Получение истории
export const getProcessingHistory = async () => {
  return authFetch(`${API_BASE_URL}/history`);
};

// Отправка отзыва
export const submitFeedback = async (feedbackData) => {
  return authFetch(`${API_BASE_URL}/feedback`, {
    method: 'POST',
    body: JSON.stringify(feedbackData),
  });
};

// Отправка обращения в поддержку
export const sendSupportRequest = async (email, subject, message) => {
  const response = await fetch(`${API_BASE_URL}/support`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ email, subject, message }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Ошибка отправки обращения');
  }
  
  return response.json();
};

// Получение отзывов
export const getReviews = async () => {
    const response = await fetch(`${API_BASE_URL}/reviews`);
    
    if (!response.ok) {
      throw new Error(`Ошибка сервера: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data || !Array.isArray(data.reviews)) {
      console.warn('Некорректная структура данных от сервера:', data);
      return { reviews: [] };
    }
    
    return data;
};

export const isAuthenticated = () => {
  const token = getToken();
  return !!token;
};