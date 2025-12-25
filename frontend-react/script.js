// Базовые константы
const API_BASE_URL = 'http://localhost:8000/api';
let isAuthenticated = false;

// DOM элементы
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const selectFilesBtn = document.getElementById('selectFilesBtn');
const uploadProgress = document.getElementById('uploadProgress');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultArea = document.getElementById('resultArea');
const resultDetails = document.getElementById('resultDetails');
const damageScore = document.getElementById('damageScore');
const reviewsContainer = document.getElementById('reviewsContainer');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const profileMenu = document.getElementById('profileMenu');
const authModal = document.getElementById('authModal');
const closeModal = document.getElementById('closeModal');
const authSubmit = document.getElementById('authSubmit');
const authSwitch = document.getElementById('authSwitch');
const modalTitle = document.getElementById('modalTitle');
const leaveFeedbackBtn = document.getElementById('leaveFeedbackBtn');
const supportBtn = document.getElementById('supportBtn');
const newAnalysisBtn = document.getElementById('newAnalysisBtn');
const logoutBtn = document.getElementById('logoutBtn');
const authButtons = document.getElementById('authButtons');

// Статические данные для демонстрации
const staticReviews = [
    {
        name: "Александр Петров",
        rating: 5,
        text: "Отличный сервис! Быстро и точно оценил повреждения моего автомобиля. Очень помогло при продаже."
    },
    {
        name: "Марина Соколова",
        rating: 5,
        text: "Использую AutoRate AI для оценки автомобилей перед покупкой. Очень удобно и надёжно!"
    },
    {
        name: "Дмитрий Иванов",
        rating: 5,
        text: "Профессиональный подход и современные технологии. Рекомендую всем автолюбителям!"
    }
];

// Демонстрационные результаты анализа
const demoResults = {
    estimated_damage: {
        score: 72,
        level: "Средние повреждения",
        details: [
            { part: "Передний бампер", damage: "Царапины и вмятины", confidence: 0.92 },
            { part: "Левая передняя дверь", damage: "Глубокая царапина", confidence: 0.87 },
            { part: "Капот", damage: "Небольшая вмятина", confidence: 0.78 },
            { part: "Правое зеркало", damage: "Трещина", confidence: 0.95 }
        ]
    },
    estimated_repair_cost: "25 000 - 35 000 руб."
};

// Загрузка отзывов с сервера (или статических данных)
async function loadReviews() {
    try {
        const response = await fetch(`${API_BASE_URL}/reviews`);
        const data = await response.json();
        displayReviews(data.reviews);
    } catch (error) {
        console.error('Ошибка загрузки отзывов:', error);
        // Используем статические отзывы
        displayReviews(staticReviews);
    }
}

// Отображение отзывов
function displayReviews(reviews) {
    reviewsContainer.innerHTML = '';
    
    reviews.forEach(review => {
        const reviewCard = document.createElement('div');
        reviewCard.className = 'review-card';
        reviewCard.innerHTML = `
            <div class="review-header">
                <div class="review-author">${review.name}</div>
                <div class="review-rating">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
            </div>
            <p class="review-text">${review.text}</p>
        `;
        reviewsContainer.appendChild(reviewCard);
    });
}

// Загрузка файла на сервер
async function uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch(`${API_BASE_URL}/upload`, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error('Ошибка загрузки');
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Ошибка:', error);
        // В демо-режиме возвращаем тестовые данные
        await new Promise(resolve => setTimeout(resolve, 1500));
        return demoResults;
    }
}

// Отображение результатов анализа
function displayResult(result) {
    damageScore.textContent = result.estimated_damage.score;
    
    let detailsHTML = `
        <div class="damage-level">
            <strong>Уровень повреждений:</strong> ${result.estimated_damage.level}
        </div>
        <div class="repair-cost">
            <strong>Примерная стоимость ремонта:</strong> ${result.estimated_repair_cost}
        </div>
        <div class="damage-parts">
            <strong>Обнаруженные повреждения:</strong>
            <ul>
    `;
    
    result.estimated_damage.details.forEach(detail => {
        detailsHTML += `
            <li>${detail.part}: ${detail.damage} (точность: ${(detail.confidence * 100).toFixed(1)}%)</li>
        `;
    });
    
    detailsHTML += `
            </ul>
        </div>
    `;
    
    resultDetails.innerHTML = detailsHTML;
    resultArea.style.display = 'block';
    
    // Прокрутка к результатам
    resultArea.scrollIntoView({ behavior: 'smooth' });
}

// Обработка загрузки файлов
async function handleFileUpload(files) {
    if (files.length === 0) return;
    
    const file = files[0];
    
    // Проверка типа файла
    if (!file.type.match('image.*')) {
        alert('Пожалуйста, загрузите изображение (JPG, PNG)');
        return;
    }
    
    // Проверка размера файла (максимум 10 МБ)
    if (file.size > 10 * 1024 * 1024) {
        alert('Размер файла не должен превышать 10 МБ');
        return;
    }
    
    // Показываем прогресс
    uploadProgress.style.display = 'block';
    resultArea.style.display = 'none';
    
    // Анимация прогресса
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 90) progress = 90;
        
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `${Math.round(progress)}%`;
        
        if (progress >= 90) {
            clearInterval(interval);
        }
    }, 300);
    
    try {
        // Загружаем файл
        const result = await uploadFile(file);
        
        // Завершаем прогресс
        clearInterval(interval);
        progressFill.style.width = '100%';
        progressText.textContent = '100%';
        
        // Скрываем прогресс и показываем результат
        setTimeout(() => {
            uploadProgress.style.display = 'none';
            displayResult(result);
        }, 500);
        
    } catch (error) {
        clearInterval(interval);
        uploadProgress.style.display = 'none';
        alert('Ошибка при загрузке файла. Пожалуйста, попробуйте еще раз.');
    }
}

// Проверка состояния сервера
async function checkServerHealth() {
    try {
        const response = await fetch('http://localhost:8000/health');
        const data = await response.json();
        console.log('Сервер активен:', data);
        return true;
    } catch (error) {
        console.error('Сервер не отвечает:', error);
        return false;
    }
}

// Инициализация приложения
async function init() {
    console.log('AutoRate AI Frontend initialized');
    
    // Проверяем сервер
    const isServerHealthy = await checkServerHealth();
    if (!isServerHealthy) {
        console.warn('Сервер не отвечает. Некоторые функции могут быть недоступны.');
    }
    
    // Загружаем отзывы
    await loadReviews();
    
    // События для загрузки файлов
    selectFilesBtn.addEventListener('click', () => {
        fileInput.click();
    });
    
    uploadArea.addEventListener('click', () => {
        fileInput.click();
    });
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.backgroundColor = '#f0f7ff';
        uploadArea.style.borderColor = 'var(--primary-color)';
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.backgroundColor = '';
        uploadArea.style.borderColor = 'var(--border-color)';
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.backgroundColor = '';
        uploadArea.style.borderColor = 'var(--border-color)';
        handleFileUpload(e.dataTransfer.files);
    });
    
    fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target.files);
    });
    
    // Кнопка нового анализа
    newAnalysisBtn.addEventListener('click', () => {
        resultArea.style.display = 'none';
        fileInput.value = '';
    });
    
    // Авторизация
    loginBtn.addEventListener('click', () => {
        modalTitle.textContent = 'Вход в систему';
        authSubmit.textContent = 'Войти';
        authSwitch.textContent = 'Нет аккаунта? Зарегистрироваться';
        authModal.style.display = 'flex';
    });
    
    registerBtn.addEventListener('click', () => {
        modalTitle.textContent = 'Регистрация';
        authSubmit.textContent = 'Зарегистрироваться';
        authSwitch.textContent = 'Уже есть аккаунт? Войти';
        authModal.style.display = 'flex';
    });
    
    closeModal.addEventListener('click', () => {
        authModal.style.display = 'none';
    });
    
    authSwitch.addEventListener('click', () => {
        if (modalTitle.textContent === 'Вход в систему') {
            modalTitle.textContent = 'Регистрация';
            authSubmit.textContent = 'Зарегистрироваться';
            authSwitch.textContent = 'Уже есть аккаунт? Войти';
        } else {
            modalTitle.textContent = 'Вход в систему';
            authSubmit.textContent = 'Войти';
            authSwitch.textContent = 'Нет аккаунта? Зарегистрироваться';
        }
    });
    
    authSubmit.addEventListener('click', async () => {
        const email = document.getElementById('authEmail').value;
        const password = document.getElementById('authPassword').value;
        
        if (!email || !password) {
            alert('Пожалуйста, заполните все поля');
            return;
        }
        
        // Валидация email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Пожалуйста, введите корректный email');
            return;
        }
        
        // Имитация авторизации
        isAuthenticated = true;
        authModal.style.display = 'none';
        
        // Показываем профиль пользователя
        authButtons.style.display = 'none';
        profileMenu.style.display = 'flex';
        
        alert(modalTitle.textContent === 'Вход в систему' ? 'Успешный вход!' : 'Регистрация успешна!');
        
        // Очистка полей
        document.getElementById('authEmail').value = '';
        document.getElementById('authPassword').value = '';
    });
    
    // Выход из системы
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        isAuthenticated = false;
        authButtons.style.display = 'flex';
        profileMenu.style.display = 'none';
        alert('Вы вышли из системы');
    });
    
    // Обработка отзыва
    leaveFeedbackBtn.addEventListener('click', () => {
        const feedback = prompt('Пожалуйста, оставьте ваш отзыв:');
        if (feedback) {
            // Имитация отправки отзыва
            setTimeout(() => {
                alert('Спасибо за ваш отзыв!');
            }, 500);
        }
    });
    
    // Обработка поддержки
    supportBtn.addEventListener('click', () => {
        const issue = prompt('Опишите вашу проблему:');
        if (issue) {
            alert('Ваше обращение отправлено в поддержку. Мы ответим вам в течение 24 часов.');
        }
    });
    
    // Клик вне модального окна
    window.addEventListener('click', (e) => {
        if (e.target === authModal) {
            authModal.style.display = 'none';
        }
    });
}

// Запуск приложения
document.addEventListener('DOMContentLoaded', init);