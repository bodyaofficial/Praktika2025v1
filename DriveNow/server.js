const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Сессии
app.use(session({
    secret: 'drivenow-secret-key-2025',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// Проверка авторизации
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

function requireAdmin(req, res, next) {
    if (!req.session.userId || !req.session.isAdmin) {
        return res.status(403).send('Доступ запрещен');
    }
    next();
}

// База данных (в памяти)
let users = [
    {
        id: 1,
        email: 'admin@drivenow.com',
        password: bcrypt.hashSync('admin123', 10),
        name: 'Администратор DriveNow',
        phone: '+7 (999) 123-45-67',
        role: 'admin',
        licenseNumber: '1234567890',
        avatar: '👑'
    },
    {
        id: 2,
        email: 'user@test.com',
        password: bcrypt.hashSync('user123', 10),
        name: 'Иван Петров',
        phone: '+7 (999) 987-65-43',
        role: 'user',
        licenseNumber: '9876543210',
        avatar: '👤'
    }
];

// Автомобили для каршеринга
let cars = [
    {
        id: 1,
        brand: 'Toyota',
        model: 'Camry',
        year: 2023,
        licensePlate: 'А123ВС77',
        pricePerMinute: 15,
        fuelLevel: 85,
        location: {
            lat: 55.751244,
            lng: 37.618423,
            address: 'ул. Тверская, 15'
        },
        color: '#3498db',
        seats: 5,
        transmission: 'Автомат',
        image: '🚗'
    },
    {
        id: 2,
        brand: 'Kia',
        model: 'Rio',
        year: 2022,
        licensePlate: 'В456ОР77',
        pricePerMinute: 12,
        fuelLevel: 45,
        location: {
            lat: 55.761244,
            lng: 37.628423,
            address: 'ул. Арбат, 20'
        },
        color: '#e74c3c',
        seats: 5,
        transmission: 'Механика',
        image: '🚙'
    },
    {
        id: 3,
        brand: 'Hyundai',
        model: 'Solaris',
        year: 2023,
        licensePlate: 'С789ТУ77',
        pricePerMinute: 13,
        fuelLevel: 90,
        location: {
            lat: 55.741244,
            lng: 37.608423,
            address: 'Китай-город'
        },
        color: '#2ecc71',
        seats: 5,
        transmission: 'Автомат',
        image: '🚘'
    },
    {
        id: 4,
        brand: 'Renault',
        model: 'Logan',
        year: 2022,
        licensePlate: 'Е321КХ77',
        pricePerMinute: 10,
        fuelLevel: 30,
        location: {
            lat: 55.771244,
            lng: 37.638423,
            address: 'Парк Горького'
        },
        color: '#9b59b6',
        seats: 5,
        transmission: 'Механика',
        image: '🚙'
    },
    {
        id: 5,
        brand: 'Volkswagen',
        model: 'Polo',
        year: 2023,
        licensePlate: 'Н654МР77',
        pricePerMinute: 14,
        fuelLevel: 75,
        location: {
            lat: 55.751244,
            lng: 37.658423,
            address: 'ул. Новый Арбат, 10'
        },
        color: '#f39c12',
        seats: 5,
        transmission: 'Автомат',
        image: '🚗'
    }
];

// Тарифы
let tariffs = [
    {
        id: 1,
        name: 'Эконом',
        pricePerMinute: 10,
        deposit: 5000,
        description: 'Бюджетные автомобили для города',
        features: ['Toyota Camry', 'Kia Rio', 'Бензин включен', 'Страховка ОСАГО']
    },
    {
        id: 2,
        name: 'Комфорт',
        pricePerMinute: 15,
        deposit: 10000,
        description: 'Комфортабельные седаны и кроссоверы',
        features: ['Hyundai Solaris', 'Renault Logan', 'Полный бак', 'Премиум-страховка']
    },
    {
        id: 3,
        name: 'Бизнес',
        pricePerMinute: 25,
        deposit: 20000,
        description: 'Автомобили бизнес-класса',
        features: ['Volkswagen Polo', 'Консьерж-сервис', 'VIP-поддержка', 'Бесплатная мойка']
    }
];

// Бронирования
let bookings = [
    {
        id: 1,
        userId: 2,
        carId: 1,
        startTime: '2025-01-15 10:00',
        endTime: '2025-01-15 12:00',
        totalPrice: 1800,
        status: 'completed'
    }
];

// Главная страница
app.get('/', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>DriveNow - Каршеринг в Москве</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            body {
                color: #333;
                line-height: 1.6;
            }
            
            /* Шапка */
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
                box-shadow: 0 2px 20px rgba(0,0,0,0.1);
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
                transition: color 0.3s;
            }
            
            .nav a:hover {
                color: #4d96ff;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
                transition: transform 0.3s, box-shadow 0.3s;
            }
            
            .btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(77, 150, 255, 0.4);
            }
            
            /* Промо-секция */
            .hero {
                background: linear-gradient(rgba(26, 26, 46, 0.9), rgba(22, 33, 62, 0.9)), 
                            url('https://sun9-17.userapi.com/impf/PZzl_rxGsOrDNBJgcEsLlYlvrX1xs9PZ2i0B2Q/EE2yctcFRGI.jpg?size=1920x768&quality=95&crop=0,0,1920,767&sign=03bc7af7e2df2d403e51a0ee2f64cc04&type=cover_group');
                background-size: cover;
                background-position: center;
                color: white;
                padding: 10rem 2rem 6rem;
                text-align: center;
                margin-top: 80px;
            }
            
            .hero h1 {
                font-size: 3.5rem;
                margin-bottom: 1rem;
                font-family: cursive;
                background: linear-gradient(135deg, #4d96ff, #6c5ce7);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }
            
            .hero p {
                font-size: 1.2rem;
                max-width: 600px;
                font-family: sans-serif;
                margin: 0 auto 2rem;
                opacity: 0.9;
            }
            
            /* Секции */
            .section {
                padding: 5rem 2rem;
                max-width: 1200px;
                margin: 0 auto;
            }
            
            .section-title {
                text-align: center;
                font-size: 2.5rem;
                margin-bottom: 3rem;
                color: #1a1a2e;
            }
            
            /* Как это работает */
            .steps {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 2rem;
                margin-top: 2rem;
            }
            
            .step {
                text-align: center;
                padding: 2rem;
                background: white;
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                transition: transform 0.3s;
            }
            
            .step:hover {
                transform: translateY(-10px);
            }
            
            .step-icon {
                font-size: 3rem;
                margin-bottom: 1rem;
            }
            
            /* Преимущества */
            .benefits {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 2rem;
                margin-top: 2rem;
            }
            
            .benefit {
                text-align: center;
                padding: 2rem;
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                border-radius: 15px;
            }
            
            /* Автомобили */
            .car-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 2rem;
                margin-top: 2rem;
            }
            
            .car-card {
                background: white;
                border-radius: 15px;
                overflow: hidden;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                transition: transform 0.3s;
            }
            
            .car-card:hover {
                transform: translateY(-10px);
            }
            
            .car-image {
                height: 200px;

                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 4rem;
            }
            
            .car-info {
                padding: 1.5rem;
            }
            
            .car-price {
                color: #4d96ff;
                font-size: 1.5rem;
                font-weight: bold;
                margin: 0.5rem 0;
            }
            
            /* Футер */
            .footer {
                background: #1a1a2e;
                color: white;
                padding: 4rem 2rem 2rem;
                margin-top: 4rem;
            }
            
            .footer-content {
                max-width: 1200px;
                margin: 0 auto;
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 3rem;
            }
            
            .footer-section h3 {
                color: #4d96ff;
                margin-bottom: 1.5rem;
            }
            
            .copyright {
                text-align: center;
                margin-top: 3rem;
                padding-top: 2rem;
                border-top: 1px solid rgba(255,255,255,0.1);
                opacity: 0.7;
            }
            
            /* Уведомления */
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                background: #4d96ff;
                color: white;
                padding: 1rem 2rem;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 1001;
                animation: slideIn 0.3s ease-out;
            }
            
            @keyframes slideIn {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/tariffs">Тарифы</a>
                    <a href="/about">О сервисе</a>
                    <a href="/parking">Парковки</a>
                    <a href="/contact">Контакты</a>
                    ${req.session.userId ? 
                        `<a href="/profile">Личный кабинет</a>
                         <a href="/logout" class="btn">Выйти</a>` : 
                        `<a href="/login" class="btn">Войти</a>`
                    }
                </nav>
            </div>
        </header>

        <!-- Промо-секция -->
        <section class="hero">
            <h1>Арендуйте авто в 3 клика</h1>
            <p>Более 1000 автомобилей по всей Москве. Бесплатная парковка. Без ограничений по пробегу.</p>
            <a href="/cars" class="btn" style="font-size: 1.2rem; padding: 1rem 3rem;">Посмотреть автомобили</a>
        </section>

        <!-- Как это работает -->
        <section class="section">
            <h2 class="section-title">Как это работает</h2>
            <div class="steps">
                <div class="step">
                    <div class="step-icon">📱</div>
                    <h3>1. Зарегистрируйтесь</h3>
                    <p>Заполните простую форму и загрузите документы</p>
                </div>
                <div class="step">
                    <div class="step-icon">🗺️</div>
                    <h3>2. Найдите авто</h3>
                    <p>Выберите автомобиль на карте или в списке</p>
                </div>
                <div class="step">
                    <div class="step-icon">🚗</div>
                    <h3>3. Поезжайте</h3>
                    <p>Забронируйте и начните поездку сразу</p>
                </div>
            </div>
        </section>

        <!-- Наши преимущества -->
        <section class="section" style="background: #f8f9fa;">
            <h2 class="section-title">Наши преимущества</h2>
            <div class="benefits">
                <div class="benefit">
                    <div class="step-icon">⏱️</div>
                    <h3>24/7</h3>
                    <p>Работаем круглосуточно</p>
                </div>
                <div class="benefit">
                    <div class="step-icon">🅿️</div>
                    <h3>Бесплатная парковка</h3>
                    <p>В любой разрешенной зоне города</p>
                </div>
                <div class="benefit">
                    <div class="step-icon">📱</div>
                    <h3>Управление в приложении</h3>
                    <p>Все функции в вашем смартфоне</p>
                </div>
                <div class="benefit">
                    <div class="step-icon">🛡️</div>
                    <h3>Полная страховка</h3>
                    <p>Защита на каждом километре</p>
                </div>
            </div>
        </section>

        <!-- Доступные автомобили -->
        <section class="section">
            <h2 class="section-title">Популярные автомобили</h2>
            <div class="car-grid">
                ${cars.slice(0, 4).map(car => `
                    <div class="car-card">
                        <div class="car-image" style="background: ${car.color};">
                            ${car.image}
                        </div>
                        <div class="car-info">
                            <h3>${car.brand} ${car.model}</h3>
                            <p>${car.year} год • ${car.transmission}</p>
                            <div class="car-price">${car.pricePerMinute} ₽/мин</div>
                            <p>📍 ${car.location.address}</p>
                            <div style="margin-top: 1rem;">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <span>Бензин: ${car.fuelLevel}%</span>
                                    <a href="/cars#car-${car.id}" class="btn" style="padding: 0.5rem 1.5rem;">
                                        Подробнее
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div style="text-align: center; margin-top: 3rem;">
                <a href="/cars" class="btn" style="padding: 1rem 3rem;">Смотреть все автомобили</a>
            </div>
        </section>

        <!-- Отзывы -->
        <section class="section" style="background: #f8f9fa;">
            <h2 class="section-title">Отзывы клиентов</h2>
            <div class="steps">
                <div class="step">
                    <div style="font-size: 2rem; margin-bottom: 1rem;">⭐️⭐️⭐️⭐️⭐️</div>
                    <p>"Очень удобный сервис! Автомобили всегда чистые и заправленные."</p>
                    <p style="margin-top: 1rem; font-weight: bold;">Анна, Москва</p>
                </div>
                <div class="step">
                    <div style="font-size: 2rem; margin-bottom: 1rem;">⭐️⭐️⭐️⭐️⭐️</div>
                    <p>"Идеально для поездок по городу. Экономия на парковке и такси."</p>
                    <p style="margin-top: 1rem; font-weight: bold;">Михаил, Москва</p>
                </div>
                <div class="step">
                    <div style="font-size: 2rem; margin-bottom: 1rem;">⭐️⭐️⭐️⭐️⭐️</div>
                    <p>"Быстрая регистрация, отличная поддержка. Пользуюсь регулярно!"</p>
                    <p style="margin-top: 1rem; font-weight: bold;">Дмитрий, Москва</p>
                </div>
            </div>
        </section>

        <!-- Футер -->
        <footer class="footer">
            <div class="footer-content">
                <div class="footer-section">
                    <h3>DriveNow</h3>
                    <p>Сервис каршеринга №1 в Москве</p>
                    <p>Более 1000 автомобилей</p>
                    <p>24/7 поддержка</p>
                </div>
                <div class="footer-section">
                    <h3>Контакты</h3>
                    <p>📞 +7 (495) 123-45-67</p>
                    <p>✉️ info@drivenow.ru</p>
                    <p>📍 Москва, ул. Тверская, 15</p>
                </div>
                <div class="footer-section">
                    <h3>Полезные ссылки</h3>
                    <p><a href="/tariffs" style="color: white; text-decoration: none;">Тарифы</a></p>
                    <p><a href="/about" style="color: white; text-decoration: none;">О сервисе</a></p>
                    <p><a href="/support" style="color: white; text-decoration: none;">Поддержка</a></p>
                </div>
                <div class="footer-section">
                    <h3>Скачать приложение</h3>
                    <p>App Store</p>
                    <p>Google Play</p>
                    <p>AppGallery</p>
                </div>
            </div>
            <div class="copyright">
                <p>© 2025 DriveNow. Все права защищены.</p>
            </div>
        </footer>
    </body>
    </html>
    `;
    res.send(html);
});

// Страница автомобилей с картой
app.get('/cars', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Автомобили - DriveNow</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
            }
            
            .cars-page {
                padding-top: 80px;
                min-height: 100vh;
            }
            
            .cars-container {
                display: grid;
                grid-template-columns: 400px 1fr;
                gap: 2rem;
                max-width: 1400px;
                margin: 0 auto;
                padding: 2rem;
            }
            
            /* Фильтры */
            .filters {
                background: white;
                padding: 2rem;
                border-radius: 15px;
                box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                height: fit-content;
            }
            
            .filter-group {
                margin-bottom: 2rem;
            }
            
            .filter-group h3 {
                margin-bottom: 1rem;
                color: #1a1a2e;
            }
            
            .filter-option {
                display: flex;
                align-items: center;
                margin-bottom: 0.5rem;
            }
            
            .filter-option input {
                margin-right: 10px;
            }
            
            /* Карта */
            .map-container {
                background: white;
                border-radius: 15px;
                overflow: hidden;
                box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                height: 600px;
                position: relative;
            }
            
            .map-placeholder {
                width: 100%;
                height: 100%;
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                flex-direction: column;
                color: #666;
            }
            
            .car-marker {
                position: absolute;
                width: 40px;
                height: 40px;
                background: #4d96ff;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                cursor: pointer;
                transform: translate(-50%, -50%);
            }
            
            /* Список автомобилей */
            .cars-list {
                grid-column: 1 / -1;
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 1.5rem;
                margin-top: 2rem;
            }
            
            .car-card {
                background: white;
                border-radius: 15px;
                overflow: hidden;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                transition: transform 0.3s;
            }
            
            .car-card:hover {
                transform: translateY(-5px);
            }
            
            .car-header {
                background: linear-gradient(135deg, #4d96ff, #6c5ce7);
                color: white;
                padding: 1.5rem;
                text-align: center;
            }
            
            .car-body {
                padding: 1.5rem;
            }
            
            .car-specs {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1rem;
                margin: 1rem 0;
            }
            
            .car-spec {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .fuel-bar {
                height: 10px;
                background: #e9ecef;
                border-radius: 5px;
                overflow: hidden;
                margin: 0.5rem 0;
            }
            
            .fuel-level {
                height: 100%;
                background: #4d96ff;
                border-radius: 5px;
            }
            
            .price-tag {
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
                margin: 1rem 0;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/tariffs">Тарифы</a>
                    <a href="/about">О сервисе</a>
                    ${req.session.userId ? 
                        `<a href="/profile">Личный кабинет</a>
                         <a href="/logout" class="btn">Выйти</a>` : 
                        `<a href="/login" class="btn">Войти</a>`
                    }
                </nav>
            </div>
        </header>

        <div class="cars-page">
            <div class="cars-container">
                <!-- Фильтры -->
                <div class="filters">
                    <h2>Фильтры</h2>
                    
                    <div class="filter-group">
                        <h3>Марка</h3>
                        ${Array.from(new Set(cars.map(car => car.brand))).map(brand => `
                            <div class="filter-option">
                                <input type="checkbox" id="${brand}" name="brand" value="${brand}">
                                <label for="${brand}">${brand}</label>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="filter-group">
                        <h3>Уровень бензина</h3>
                        <div class="filter-option">
                            <input type="checkbox" id="fuel-high" name="fuel" value="high">
                            <label for="fuel-high">Высокий (75-100%)</label>
                        </div>
                        <div class="filter-option">
                            <input type="checkbox" id="fuel-medium" name="fuel" value="medium">
                            <label for="fuel-medium">Средний (50-75%)</label>
                        </div>
                        <div class="filter-option">
                            <input type="checkbox" id="fuel-low" name="fuel" value="low">
                            <label for="fuel-low">Низкий (0-50%)</label>
                        </div>
                    </div>
                    
                    <div class="filter-group">
                        <h3>Стоимость, ₽/мин</h3>
                        <div class="filter-option">
                            <input type="checkbox" id="price-low" name="price" value="low">
                            <label for="price-low">До 12</label>
                        </div>
                        <div class="filter-option">
                            <input type="checkbox" id="price-medium" name="price" value="medium">
                            <label for="price-medium">12-15</label>
                        </div>
                        <div class="filter-option">
                            <input type="checkbox" id="price-high" name="price" value="high">
                            <label for="price-high">Выше 15</label>
                        </div>
                    </div>
                    
                    <button class="btn" style="width: 100%; margin-top: 1rem;">Применить фильтры</button>
                </div>
                
                <!-- Карта -->
                <div class="map-container">
                    <div class="map-placeholder">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">🗺️</div>
                        <h3>Карта автомобилей DriveNow</h3>
                        <p>На карте отображены доступные автомобили</p>
                        
                        <!-- Маркеры автомобилей -->
                        ${cars.map(car => `
                            <div class="car-marker" 
                                 style="left: ${50 + Math.random() * 40}%; 
                                        top: ${40 + Math.random() * 40}%;
                                        background: ${car.color};"
                                 title="${car.brand} ${car.model}">
                                ${car.image}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Список автомобилей -->
                <div class="cars-list">
                    ${cars.map(car => `
                        <div class="car-card" id="car-${car.id}">
                            <div class="car-header">
                                <div style="font-size: 3rem;">${car.image}</div>
                                <h3>${car.brand} ${car.model}</h3>
                                <p>${car.licensePlate}</p>
                            </div>
                            <div class="car-body">
                                <div class="car-specs">
                                    <div class="car-spec">📅 ${car.year} год</div>
                                    <div class="car-spec">👥 ${car.seats} мест</div>
                                    <div class="car-spec">⚙️ ${car.transmission}</div>
                                    <div class="car-spec">📍 ${car.location.address.split(',')[0]}</div>
                                </div>
                                
                                <div style="margin: 1rem 0;">
                                    <div>Бензин:</div>
                                    <div class="fuel-bar">
                                        <div class="fuel-level" style="width: ${car.fuelLevel}%"></div>
                                    </div>
                                    <div style="text-align: right; font-size: 0.9rem;">${car.fuelLevel}%</div>
                                </div>
                                
                                <div class="price-tag">${car.pricePerMinute} ₽/мин</div>
                                
                                ${req.session.userId ? 
                                    `<form action="/book" method="POST" style="margin-top: 1rem;">
                                        <input type="hidden" name="carId" value="${car.id}">
                                        <button type="submit" class="btn" style="width: 100%;">
                                            🚗 Забронировать
                                        </button>
                                    </form>` :
                                    `<a href="/login" class="btn" style="width: 100%; display: block; text-align: center;">
                                        🔐 Войти для бронирования
                                    </a>`
                                }
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Бронирование автомобиля
app.post('/book', requireAuth, (req, res) => {
    const carId = parseInt(req.body.carId);
    const car = cars.find(c => c.id === carId);
    
    if (!car) {
        return res.status(404).send('Автомобиль не найден');
    }
    
    const newBooking = {
        id: bookings.length + 1,
        userId: req.session.userId,
        carId: carId,
        startTime: new Date().toISOString(),
        endTime: null,
        totalPrice: 0,
        status: 'active'
    };
    
    bookings.push(newBooking);
    
    res.send(`
        <html>
        <head>
            <title>Бронирование успешно - DriveNow</title>
            <style>
                body { font-family: Arial; text-align: center; padding: 100px; }
                .success { background: #2ecc71; color: white; padding: 20px; border-radius: 10px; margin: 20px auto; max-width: 500px; }
                .btn { background: #4d96ff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px; }
            </style>
        </head>
        <body>
            <div class="success">
                <h1>✅ Успешно!</h1>
                <h2>${car.brand} ${car.model} забронирован</h2>
                <p>Номер бронирования: #${newBooking.id}</p>
                <p>Начало: ${new Date(newBooking.startTime).toLocaleString('ru-RU')}</p>
            </div>
            <p><a href="/cars" class="btn">Вернуться к автомобилям</a></p>
            <p><a href="/profile" class="btn">Перейти в личный кабинет</a></p>
        </body>
        </html>
    `);
});

// Страница тарифов
app.get('/tariffs', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Тарифы - DriveNow</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
            }
            
            .tariffs-page {
                padding-top: 80px;
                background: #f8f9fa;
                min-height: 100vh;
            }
            
            .tariffs-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 3rem 2rem;
            }
            
            .section-title {
                text-align: center;
                font-size: 2.5rem;
                margin-bottom: 3rem;
                color: #1a1a2e;
            }
            
            .tariffs-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
                gap: 2rem;
                margin-bottom: 4rem;
            }
            
            .tariff-card {
                background: white;
                border-radius: 15px;
                overflow: hidden;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                transition: transform 0.3s;
            }
            
            .tariff-card:hover {
                transform: translateY(-10px);
            }
            
            .tariff-header {
                padding: 2rem;
                text-align: center;
                color: white;
            }
            
            .tariff-name {
                font-size: 1.8rem;
                margin-bottom: 1rem;
            }
            
            .tariff-price {
                font-size: 3rem;
                font-weight: bold;
            }
            
            .tariff-body {
                padding: 2rem;
            }
            
            .feature-list {
                list-style: none;
                margin: 1.5rem 0;
            }
            
            .feature-list li {
                padding: 0.5rem 0;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .feature-list li:before {
                content: "✓";
                color: #4d96ff;
                font-weight: bold;
            }
            
            .conditions {
                background: white;
                border-radius: 15px;
                padding: 2rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .condition-item {
                margin-bottom: 2rem;
                padding-bottom: 2rem;
                border-bottom: 1px solid #eee;
            }
            
            .condition-item:last-child {
                border-bottom: none;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/tariffs">Тарифы</a>
                    <a href="/about">О сервисе</a>
                    ${req.session.userId ? 
                        `<a href="/profile">Личный кабинет</a>
                         <a href="/logout" class="btn">Выйти</a>` : 
                        `<a href="/login" class="btn">Войти</a>`
                    }
                </nav>
            </div>
        </header>

        <div class="tariffs-page">
            <div class="tariffs-container">
                <h1 class="section-title">Наши тарифы</h1>
                
                <div class="tariffs-grid">
                    ${tariffs.map(tariff => `
                        <div class="tariff-card">
                            <div class="tariff-header" style="background: ${tariff.id === 3 ? '#f39c12' : tariff.id === 2 ? '#3498db' : '#2ecc71'};">
                                <div class="tariff-name">${tariff.name}</div>
                                <div class="tariff-price">${tariff.pricePerMinute} ₽/мин</div>
                                <div style="opacity: 0.9;">Залог: ${tariff.deposit} ₽</div>
                            </div>
                            <div class="tariff-body">
                                <p style="color: #666; margin-bottom: 1rem;">${tariff.description}</p>
                                <ul class="feature-list">
                                    ${tariff.features.map(feature => `
                                        <li>${feature}</li>
                                    `).join('')}
                                </ul>
                                ${req.session.userId ? 
                                    `<a href="/cars" class="btn" style="width: 100%; display: block; text-align: center;">
                                        Выбрать автомобиль
                                    </a>` :
                                    `<a href="/register" class="btn" style="width: 100%; display: block; text-align: center;">
                                        Зарегистрироваться
                                    </a>`
                                }
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="conditions">
                    <h2 style="text-align: center; margin-bottom: 2rem; color: #1a1a2e;">Условия аренды</h2>
                    
                    <div class="condition-item">
                        <h3>📄 Страховка</h3>
                        <p>Все автомобили застрахованы по ОСАГО и КАСКО. Франшиза - 15 000 ₽</p>
                    </div>
                    
                    <div class="condition-item">
                        <h3>⚖️ Штрафы</h3>
                        <p>Штрафы ГИБДД списываются с привязанной карты в течение 3 рабочих дней</p>
                    </div>
                    
                    <div class="condition-item">
                        <h3>📏 Пробег</h3>
                        <p>Без ограничений по пробегу. Включено до 200 км в сутки, далее - 10 ₽/км</p>
                    </div>
                    
                    <div class="condition-item">
                        <h3>⛽ Топливо</h3>
                        <p>Автомобиль выдается с полным баком. Возвращать можно с любым уровнем топлива</p>
                    </div>
                    
                    <div class="condition-item">
                        <h3>🅿️ Парковка</h3>
                        <p>Бесплатная парковка в любых разрешенных зонах города</p>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Страница о сервисе
app.get('/about', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>О сервисе - DriveNow</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
            }
            
            .about-page {
                padding-top: 80px;
                background: #f8f9fa;
                min-height: 100vh;
            }
            
            .about-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 3rem 2rem;
            }
            
            .section-title {
                text-align: center;
                font-size: 2.5rem;
                margin-bottom: 3rem;
                color: #1a1a2e;
            }
            
            .company-info {
                background: white;
                border-radius: 15px;
                padding: 3rem;
                margin-bottom: 3rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .stats {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 2rem;
                margin: 3rem 0;
            }
            
            .stat-item {
                text-align: center;
                padding: 2rem;
                background: white;
                border-radius: 15px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }
            
            .stat-number {
                font-size: 2.5rem;
                font-weight: bold;
                color: #4d96ff;
                margin-bottom: 0.5rem;
            }
            
            .faq {
                background: white;
                border-radius: 15px;
                padding: 3rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .faq-item {
                margin-bottom: 1.5rem;
                border-bottom: 1px solid #eee;
                padding-bottom: 1.5rem;
            }
            
            .faq-question {
                font-weight: bold;
                color: #1a1a2e;
                margin-bottom: 0.5rem;
                cursor: pointer;
            }
            
            .faq-answer {
                color: #666;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/tariffs">Тарифы</a>
                    <a href="/about">О сервисе</a>
                    ${req.session.userId ? 
                        `<a href="/profile">Личный кабинет</a>
                         <a href="/logout" class="btn">Выйти</a>` : 
                        `<a href="/login" class="btn">Войти</a>`
                    }
                </nav>
            </div>
        </header>

        <div class="about-page">
            <div class="about-container">
                <h1 class="section-title">О сервисе DriveNow</h1>
                
                <div class="company-info">
                    <h2 style="margin-bottom: 1.5rem; color: #1a1a2e;">Наша история</h2>
                    <p style="line-height: 1.8; margin-bottom: 1rem;">
                        DriveNow - это современный каршеринговый сервис, который изменил представление о городской мобильности. 
                        Мы начали свою работу в 2020 году с небольшого парка из 50 автомобилей и сегодня являемся одним из 
                        лидеров рынка каршеринга в Москве.
                    </p>
                    <p style="line-height: 1.8;">
                        Наша миссия - сделать передвижение по городу максимально удобным, экономичным и экологичным. 
                        Мы верим, что будущее городской мобильности - за совместным использованием транспортных средств.
                    </p>
                </div>
                
                <div class="stats">
                    <div class="stat-item">
                        <div class="stat-number">1000+</div>
                        <div>Автомобилей</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">50,000+</div>
                        <div>Довольных клиентов</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">24/7</div>
                        <div>Поддержка</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-number">95%</div>
                        <div>Положительных отзывов</div>
                    </div>
                </div>
                
                <div class="faq">
                    <h2 style="margin-bottom: 2rem; color: #1a1a2e; text-align: center;">Часто задаваемые вопросы</h2>
                    
                    <div class="faq-item">
                        <div class="faq-question">🤔 Как начать пользоваться DriveNow?</div>
                        <div class="faq-answer">
                            Зарегистрируйтесь через сайт или приложение, загрузите документы (права и паспорт), 
                            дождитесь проверки (обычно 15-30 минут), и можно начинать поездки!
                        </div>
                    </div>
                    
                    <div class="faq-item">
                        <div class="faq-question">💰 Сколько стоит поездка?</div>
                        <div class="faq-answer">
                            Стоимость рассчитывается поминутно, от 10 ₽/мин. Полная стоимость отображается 
                            перед началом бронирования.
                        </div>
                    </div>
                    
                    <div class="faq-item">
                        <div class="faq-question">⛽ Нужно ли заправлять автомобиль?</div>
                        <div class="faq-answer">
                            Нет, все автомобили заправляются нашими сотрудниками. Вы можете оставить автомобиль 
                            с любым уровнем топлива.
                        </div>
                    </div>
                    
                    <div class="faq-item">
                        <div class="faq-question">🅿️ Где можно оставить автомобиль?</div>
                        <div class="faq-answer">
                            В любой разрешенной для парковки зоне в пределах города. Парковка бесплатная.
                        </div>
                    </div>
                    
                    <div class="faq-item">
                        <div class="faq-question">📱 Есть ли мобильное приложение?</div>
                        <div class="faq-answer">
                            Да, приложение DriveNow доступно в App Store и Google Play. Все функции доступны 
                            как в приложении, так и на сайте.
                        </div>
                    </div>
                    
                    <div class="faq-item">
                        <div class="faq-question">🚗 Какие автомобили есть в парке?</div>
                        <div class="faq-answer">
                            В нашем парке представлены автомобили разных классов: от экономичных Kia Rio до 
                            комфортабельных Toyota Camry. Все автомобили не старше 3 лет.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Страница регистрации
app.get('/register', (req, res) => {
    if (req.session.userId) {
        return res.redirect('/profile');
    }
    
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Регистрация - DriveNow</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .register-page {
                min-height: 100vh;
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 2rem;
            }
            
            .register-container {
                background: white;
                border-radius: 20px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.1);
                width: 100%;
                max-width: 800px;
                overflow: hidden;
            }
            
            .register-header {
                background: linear-gradient(135deg, #4d96ff 0%, #6c5ce7 100%);
                color: white;
                padding: 3rem;
                text-align: center;
            }
            
            .register-header h1 {
                font-size: 2.5rem;
                margin-bottom: 1rem;
            }
            
            .register-body {
                padding: 3rem;
            }
            
            .form-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 1.5rem;
                margin-bottom: 2rem;
            }
            
            .form-group {
                margin-bottom: 1.5rem;
            }
            
            .form-group label {
                display: block;
                margin-bottom: 0.5rem;
                color: #333;
                font-weight: 500;
            }
            
            .form-group input {
                width: 100%;
                padding: 1rem;
                border: 2px solid #e0e0e0;
                border-radius: 10px;
                font-size: 1rem;
                transition: border-color 0.3s;
            }
            
            .form-group input:focus {
                outline: none;
                border-color: #4d96ff;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 1rem 2rem;
                border-radius: 10px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
                font-size: 1.1rem;
                width: 100%;
            }
            
            .btn:hover {
                opacity: 0.9;
            }
            
            .login-link {
                text-align: center;
                margin-top: 1.5rem;
                color: #666;
            }
            
            .login-link a {
                color: #4d96ff;
                text-decoration: none;
                font-weight: 500;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <a href="/" style="color: white; text-decoration: none;">← На главную</a>
            </div>
        </header>

        <div class="register-page">
            <div class="register-container">
                <div class="register-header">
                    <h1>Регистрация в DriveNow</h1>
                    <p>Заполните форму и начните пользоваться каршерингом уже сегодня</p>
                </div>
                
                <div class="register-body">
                    <form action="/register" method="POST">
                        <div class="form-grid">
                            <div class="form-group">
                                <label for="name">👤 Имя и фамилия *</label>
                                <input type="text" id="name" name="name" required placeholder="Иван Иванов">
                            </div>
                            
                            <div class="form-group">
                                <label for="phone">📱 Телефон *</label>
                                <input type="tel" id="phone" name="phone" required placeholder="+7 (999) 123-45-67">
                            </div>
                            
                            <div class="form-group">
                                <label for="email">📧 Email *</label>
                                <input type="email" id="email" name="email" required placeholder="example@mail.ru">
                            </div>
                            
                            <div class="form-group">
                                <label for="password">🔑 Пароль *</label>
                                <input type="password" id="password" name="password" required minlength="6" placeholder="Не менее 6 символов">
                            </div>
                            
                            <div class="form-group">
                                <label for="passport">📄 Серия и номер паспорта *</label>
                                <input type="text" id="passport" name="passport" required placeholder="4510 123456">
                            </div>
                            
                            <div class="form-group">
                                <label for="license">🚗 Номер водительского удостоверения *</label>
                                <input type="text" id="license" name="license" required placeholder="1234567890">
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label>📷 Фото/скан прав и паспорта</label>
                            <div style="border: 2px dashed #e0e0e0; border-radius: 10px; padding: 2rem; text-align: center; margin-top: 0.5rem;">
                                <div style="font-size: 3rem; margin-bottom: 1rem;">📎</div>
                                <p>Перетащите файлы сюда или <span style="color: #4d96ff; cursor: pointer;">выберите на компьютере</span></p>
                                <p style="color: #666; font-size: 0.9rem;">Требуется: фото паспорта (разворот с фото) и водительских прав</p>
                            </div>
                        </div>
                        
                        <div style="margin: 2rem 0; padding: 1rem; background: #f8f9fa; border-radius: 10px;">
                            <div style="display: flex; align-items: start; gap: 10px;">
                                <input type="checkbox" id="agreement" required style="width: auto; margin-top: 5px;">
                                <label for="agreement" style="font-size: 0.9rem;">
                                    Я соглашаюсь с <a href="#" style="color: #4d96ff;">Пользовательским соглашением</a>, 
                                    <a href="#" style="color: #4d96ff;">Политикой конфиденциальности</a> и даю согласие на 
                                    обработку персональных данных
                                </label>
                            </div>
                        </div>
                        
                        <button type="submit" class="btn">✅ Отправить на проверку</button>
                    </form>
                    
                    <div class="login-link">
                        Уже есть аккаунт? <a href="/login">Войти</a>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Обработка регистрации
app.post('/register', (req, res) => {
    const { name, email, password, phone, passport, license } = req.body;
    
    // Проверяем, есть ли уже такой email
    if (users.find(u => u.email === email)) {
        return res.send(`
            <html>
            <head>
                <title>Ошибка регистрации - DriveNow</title>
                <style>
                    body { font-family: Arial; text-align: center; padding: 100px; }
                    .error { background: #e74c3c; color: white; padding: 20px; border-radius: 10px; margin: 20px auto; max-width: 500px; }
                    .btn { background: #4d96ff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px; }
                </style>
            </head>
            <body>
                <div class="error">
                    <h1>❌ Ошибка регистрации</h1>
                    <p>Пользователь с таким email уже существует</p>
                </div>
                <p><a href="/register" class="btn">Попробовать снова</a></p>
                <p><a href="/login" class="btn">Войти в аккаунт</a></p>
            </body>
            </html>
            
        `);
    }
    
    const newUser = {
        id: users.length + 1,
        email,
        password: bcrypt.hashSync(password, 10),
        name,
        phone,
        licenseNumber: license,
        passportNumber: passport,
        role: 'user',
        avatar: '👤',
        registrationDate: new Date().toISOString(),
        status: 'pending' // Ожидает проверки документов
    };

    
    
    users.push(newUser);
    
    res.send(`
        <html>
        <head>
            <title>Регистрация успешна - DriveNow</title>
            <style>
                body { font-family: Arial; text-align: center; padding: 100px; }
                .success { background: #2ecc71; color: white; padding: 40px; border-radius: 15px; margin: 20px auto; max-width: 600px; }
                .btn { background: #4d96ff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 10px; display: inline-block; margin: 10px; font-size: 1.1rem; }
            </style>
        </head>
        <body>
            <div class="success">
                <div style="font-size: 4rem; margin-bottom: 1rem;">✅</div>
                <h1>Заявка отправлена!</h1>
                <h2>Добро пожаловать в DriveNow, ${name}!</h2>
                <p style="margin: 1rem 0;">Ваша заявка на регистрацию принята. Проверка документов занимает до 24 часов.</p>
                <p style="margin: 1rem 0; font-weight: bold;">Номер заявки: #${newUser.id}</p>
                <p>Мы отправим уведомление на ${email} после проверки документов.</p>
            </div>
            <p><a href="/" class="btn">На главную</a></p>
            <p><a href="/login" class="btn">Войти в аккаунт</a></p>
        </body>
        </html>
    `);
});

// Вход в систему
app.get('/login', (req, res) => {
    if (req.session.userId) {
        return res.redirect('/profile');
    }
    
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Вход - DriveNow</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            .login-page {
                min-height: 100vh;
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 2rem;
            }
            
            .login-container {
                background: white;
                border-radius: 20px;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                width: 100%;
                max-width: 500px;
                overflow: hidden;
            }
            
            .login-header {
                background: linear-gradient(135deg, #4d96ff 0%, #6c5ce7 100%);
                color: white;
                padding: 3rem 2rem;
                text-align: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 15px;
                font-size: 2.5rem;
                font-weight: bold;
                margin-bottom: 1rem;
            }
            
            .login-body {
                padding: 3rem;
            }
            
            .form-group {
                margin-bottom: 1.5rem;
            }
            
            .form-group label {
                display: block;
                margin-bottom: 0.5rem;
                color: #333;
                font-weight: 500;
            }
            
            .form-group input {
                width: 100%;
                padding: 1rem;
                border: 2px solid #e0e0e0;
                border-radius: 10px;
                font-size: 1rem;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 1rem;
                border-radius: 10px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
                font-size: 1.1rem;
                width: 100%;
            }
            
            .links {
                text-align: center;
                margin-top: 1.5rem;
                color: #666;
            }
            
            .links a {
                color: #4d96ff;
                text-decoration: none;
            }
            
            .test-users {
                background: #f8f9fa;
                border-radius: 10px;
                padding: 1rem;
                margin-top: 1.5rem;
                font-size: 0.9rem;
            }
        </style>
    </head>
    <body>
        <div class="login-page">
            <div class="login-container">
                <div class="login-header">
                    <div class="logo">
                        <span>🚗</span>
                        <span>DriveNow</span>
                    </div>
                    <h1>Вход в личный кабинет</h1>
                </div>
                
                <div class="login-body">
                    <form action="/login" method="POST">
                        <div class="form-group">
                            <label for="email">📧 Email</label>
                            <input type="email" id="email" name="email" required placeholder="example@mail.ru">
                        </div>
                        
                        <div class="form-group">
                            <label for="password">🔑 Пароль</label>
                            <input type="password" id="password" name="password" required placeholder="Ваш пароль">
                        </div>
                        
                        <button type="submit" class="btn">🚀 Войти</button>
                    </form>
                    
                    <div class="links">
                        <p>Нет аккаунта? <a href="/register">Зарегистрироваться</a></p>
                        <p><a href="/">← На главную</a></p>
                    </div>
                    
                    <div class="test-users">
                        <p style="font-weight: bold; margin-bottom: 0.5rem;">Тестовые пользователи:</p>
                        <p>👑 Администратор: admin@drivenow.com / admin123</p>
                        <p>👤 Пользователь: user@test.com / user123</p>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Обработка входа
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    
    if (user && bcrypt.compareSync(password, user.password)) {
        req.session.userId = user.id;
        req.session.userName = user.name;
        req.session.role = user.role;
        req.session.isAdmin = user.role === 'admin';
        
        // Перенаправляем в личный кабинет
        res.redirect('/profile');
    } else {
        res.send(`
            <html>
            <head>
                <title>Ошибка входа - DriveNow</title>
                <style>
                    body { font-family: Arial; text-align: center; padding: 100px; }
                    .error { background: #e74c3c; color: white; padding: 20px; border-radius: 10px; margin: 20px auto; max-width: 500px; }
                    .btn { background: #4d96ff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px; }
                </style>
            </head>
            <body>
                <div class="error">
                    <h1>❌ Ошибка входа</h1>
                    <p>Неверный email или пароль</p>
                </div>
                <p><a href="/login" class="btn">Попробовать снова</a></p>
                <p><a href="/" class="btn">На главную</a></p>
            </body>
            </html>
        `);
    }
});

// Личный кабинет
app.get('/profile', requireAuth, (req, res) => {
    const user = users.find(u => u.id === req.session.userId);
    const userBookings = bookings.filter(b => b.userId === req.session.userId);
    
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Личный кабинет - DriveNow</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
            }
            
            .profile-page {
                padding-top: 80px;
                min-height: 100vh;
                background: #f8f9fa;
            }
            
            .profile-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 2rem;
            }
            
            .profile-sidebar {
                background: white;
                border-radius: 15px;
                padding: 2rem;
                box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                margin-bottom: 2rem;
            }
            
            .user-info {
                display: flex;
                align-items: center;
                gap: 1.5rem;
                margin-bottom: 2rem;
            }
            
            .user-avatar {
                font-size: 4rem;
            }
            
            .user-details h2 {
                margin-bottom: 0.5rem;
                color: #1a1a2e;
            }
            
            .user-status {
                display: inline-block;
                padding: 0.3rem 1rem;
                background: #2ecc71;
                color: white;
                border-radius: 20px;
                font-size: 0.9rem;
            }
            
            .profile-menu {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 1rem;
            }
            
            .menu-item {
                background: #f8f9fa;
                padding: 1.5rem;
                border-radius: 10px;
                text-align: center;
                text-decoration: none;
                color: #333;
                transition: transform 0.3s;
            }
            
            .menu-item:hover {
                transform: translateY(-5px);
                background: white;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }
            
            .menu-icon {
                font-size: 2rem;
                margin-bottom: 0.5rem;
            }
            
            .section-title {
                color: #1a1a2e;
                margin: 2rem 0 1rem;
            }
            
            .bookings-table {
                background: white;
                border-radius: 15px;
                overflow: hidden;
                box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                margin-bottom: 2rem;
            }
            
            table {
                width: 100%;
                border-collapse: collapse;
            }
            
            th, td {
                padding: 1rem;
                text-align: left;
                border-bottom: 1px solid #eee;
            }
            
            th {
                background: #f8f9fa;
                font-weight: 600;
            }
            
            .status-active {
                color: #2ecc71;
                font-weight: bold;
            }
            
            .status-completed {
                color: #3498db;
            }
            
            .status-cancelled {
                color: #e74c3c;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/tariffs">Тарифы</a>
                    <a href="/profile">Личный кабинет</a>
                    <a href="/logout" class="btn">Выйти</a>
                </nav>
            </div>
        </header>

        <div class="profile-page">
            <div class="profile-container">
                <!-- Информация о пользователе -->
                <div class="profile-sidebar">
                    <div class="user-info">
                        <div class="user-avatar">${user.avatar}</div>
                        <div class="user-details">
                            <h2>${user.name}</h2>
                            <p>${user.email}</p>
                            <p>${user.phone}</p>
                            <span class="user-status">✅ Активный</span>
                        </div>
                    </div>
                    
                    <div class="profile-menu">
                        <a href="/profile#history" class="menu-item">
                            <div class="menu-icon">📋</div>
                            <div>История поездок</div>
                        </a>
                        <a href="/profile#bookings" class="menu-item">
                            <div class="menu-icon">🚗</div>
                            <div>Мои бронирования</div>
                        </a>
                        <a href="/profile#cards" class="menu-item">
                            <div class="menu-icon">💳</div>
                            <div>Платежные карты</div>
                        </a>
                        <a href="/profile#settings" class="menu-item">
                            <div class="menu-icon">⚙️</div>
                            <div>Настройки</div>
                        </a>
                        ${req.session.isAdmin ? `
                            <a href="/admin" class="menu-item" style="background: #ffeb3b;">
                                <div class="menu-icon">👑</div>
                                <div>Админ-панель</div>
                            </a>
                        ` : ''}
                    </div>
                </div>
                
                <!-- История поездок -->
                <h2 class="section-title" id="history">📋 История поездок</h2>
                <div class="bookings-table">
                    ${userBookings.length === 0 ? 
                        `<div style="padding: 3rem; text-align: center; color: #666;">
                            <div style="font-size: 3rem; margin-bottom: 1rem;">🚗</div>
                            <h3>У вас пока нет поездок</h3>
                            <p>Выберите автомобиль и начните первую поездку</p>
                            <a href="/cars" class="btn" style="margin-top: 1rem;">Выбрать автомобиль</a>
                        </div>` : 
                        `<table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Автомобиль</th>
                                    <th>Начало</th>
                                    <th>Конец</th>
                                    <th>Стоимость</th>
                                    <th>Статус</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${userBookings.map(booking => {
                                    const car = cars.find(c => c.id === booking.carId);
                                    return `
                                        <tr>
                                            <td>#${booking.id}</td>
                                            <td>${car ? `${car.brand} ${car.model}` : 'Неизвестно'}</td>
                                            <td>${new Date(booking.startTime).toLocaleString('ru-RU')}</td>
                                            <td>${booking.endTime ? new Date(booking.endTime).toLocaleString('ru-RU') : 'В процессе'}</td>
                                            <td>${booking.totalPrice} ₽</td>
                                            <td class="status-${booking.status}">${
                                                booking.status === 'active' ? 'Активна' :
                                                booking.status === 'completed' ? 'Завершена' :
                                                booking.status === 'cancelled' ? 'Отменена' : booking.status
                                            }</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>`
                    }
                </div>
                
                <!-- Информация о водительских правах -->
                <h2 class="section-title" id="cards">📄 Мои документы</h2>
                <div class="profile-sidebar">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
                        <div>
                            <h3>Водительское удостоверение</h3>
                            <p style="margin: 0.5rem 0;">Номер: <strong>${user.licenseNumber}</strong></p>
                            <p style="color: #2ecc71;">✅ Проверено</p>
                        </div>
                        <div>
                            <h3>Паспортные данные</h3>
                            <p style="margin: 0.5rem 0;">Номер: <strong>${user.passportNumber || 'Не указан'}</strong></p>
                            <p style="color: #2ecc71;">✅ Проверено</p>
                        </div>
                    </div>
                </div>
                
                <!-- Привязанные карты -->
                <h2 class="section-title" id="cards">💳 Привязанные карты</h2>
                <div class="profile-sidebar">
                    <div style="padding: 1rem; background: linear-gradient(135deg, #4d96ff, #6c5ce7); color: white; border-radius: 10px; margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <div>💳 •••• 1234</div>
                                <div style="font-size: 0.9rem; opacity: 0.9;">Сбербанк</div>
                            </div>
                            <div style="text-align: right;">
                                <div>Баланс: 5,000 ₽</div>
                                <div style="font-size: 0.9rem; opacity: 0.9;">Основная</div>
                            </div>
                        </div>
                    </div>
                    <button class="btn" style="width: 100%;">➕ Добавить карту</button>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Админ-панель
app.get('/admin', requireAdmin, (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Админ-панель - DriveNow</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Arial', sans-serif;
            }
            
            .admin-page {
                min-height: 100vh;
                background: #1a1a2e;
                color: white;
            }
            
            .admin-sidebar {
                width: 250px;
                background: #16213e;
                position: fixed;
                height: 100vh;
                padding: 2rem 0;
            }
            
            .admin-logo {
                padding: 0 2rem 2rem;
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.5rem;
                font-weight: bold;
                color: #4d96ff;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                margin-bottom: 2rem;
            }
            
            .admin-menu {
                padding: 0 1rem;
            }
            
            .admin-menu a {
                display: block;
                padding: 1rem;
                color: white;
                text-decoration: none;
                border-radius: 5px;
                margin-bottom: 0.5rem;
                transition: background 0.3s;
            }
            
            .admin-menu a:hover {
                background: rgba(77, 150, 255, 0.2);
            }
            
            .admin-menu a.active {
                background: #4d96ff;
            }
            
            .admin-content {
                margin-left: 250px;
                padding: 2rem;
                min-height: 100vh;
            }
            
            .admin-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 2rem;
            }
            
            .stats-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 1.5rem;
                margin-bottom: 2rem;
            }
            
            .stat-card {
                background: white;
                color: #333;
                padding: 1.5rem;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            }
            
            .stat-number {
                font-size: 2rem;
                font-weight: bold;
                color: #4d96ff;
                margin-bottom: 0.5rem;
            }
            
            .table-container {
                background: white;
                border-radius: 10px;
                overflow: hidden;
                box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                margin-bottom: 2rem;
            }
            
            table {
                width: 100%;
                border-collapse: collapse;
            }
            
            th, td {
                padding: 1rem;
                text-align: left;
                border-bottom: 1px solid #eee;
                color: #333;
            }
            
            th {
                background: #f8f9fa;
                font-weight: 600;
            }
            
            .btn {
                background: #4d96ff;
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 5px;
                border: none;
                cursor: pointer;
                text-decoration: none;
                display: inline-block;
            }
            
            .btn-sm {
                padding: 0.3rem 0.8rem;
                font-size: 0.9rem;
            }
        </style>
    </head>
    <body>
        <div class="admin-page">
            <!-- Сайдбар -->
            <div class="admin-sidebar">
                <div class="admin-logo">
                    <span>👑</span>
                    <span>DriveNow Admin</span>
                </div>
                
                <div class="admin-menu">
                    <a href="/admin" class="active">📊 Панель управления</a>
                    <a href="/admin/users">👥 Пользователи</a>
                    <a href="/admin/cars">🚗 Автомобили</a>
                    <a href="/admin/bookings">📋 Бронирования</a>
                    <a href="/admin/support">💬 Поддержка</a>
                    <a href="/" style="margin-top: 2rem;">← На сайт</a>
                </div>
            </div>
            
            <!-- Основной контент -->
            <div class="admin-content">
                <div class="admin-header">
                    <h1>👑 Панель управления</h1>
                    <div>
                        <span style="margin-right: 1rem;">${req.session.userName}</span>
                        <a href="/logout" class="btn">Выйти</a>
                    </div>
                </div>
                
                <!-- Статистика -->
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${users.length}</div>
                        <div>Пользователей</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${cars.length}</div>
                        <div>Автомобилей</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${bookings.length}</div>
                        <div>Бронирований</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${bookings.filter(b => b.status === 'active').length}</div>
                        <div>Активных поездок</div>
                    </div>
                </div>
                
                <!-- Последние бронирования -->
                <h2 style="color: white; margin-bottom: 1rem;">📋 Последние бронирования</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Пользователь</th>
                                <th>Автомобиль</th>
                                <th>Начало</th>
                                <th>Статус</th>
                                <th>Действия</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bookings.slice(-5).reverse().map(booking => {
                                const user = users.find(u => u.id === booking.userId);
                                const car = cars.find(c => c.id === booking.carId);
                                return `
                                    <tr>
                                        <td>#${booking.id}</td>
                                        <td>${user ? user.name : 'Неизвестно'}</td>
                                        <td>${car ? `${car.brand} ${car.model}` : 'Неизвестно'}</td>
                                        <td>${new Date(booking.startTime).toLocaleString('ru-RU')}</td>
                                        <td>${booking.status === 'active' ? '🟢 Активна' : '🔵 Завершена'}</td>
                                        <td>
                                            <button class="btn btn-sm">Просмотр</button>
                                        </td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
                
                <!-- Последние пользователи -->
                <h2 style="color: white; margin-bottom: 1rem;">👥 Новые пользователи</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Имя</th>
                                <th>Email</th>
                                <th>Телефон</th>
                                <th>Дата регистрации</th>
                                <th>Статус</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${users.slice(-5).reverse().map(user => `
                                <tr>
                                    <td>#${user.id}</td>
                                    <td>${user.name}</td>
                                    <td>${user.email}</td>
                                    <td>${user.phone || 'Не указан'}</td>
                                    <td>${new Date(user.registrationDate || Date.now()).toLocaleDateString('ru-RU')}</td>
                                    <td>${user.role === 'admin' ? '👑 Админ' : '👤 Пользователь'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Выход из системы
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

// Страница парковок
app.get('/parking', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Парковки - DriveNow</title>
        <style>
            /* Стили как на главной странице */
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
            }
            
            .parking-page {
                padding-top: 80px;
                min-height: 100vh;
                background: #f8f9fa;
            }
            
            .parking-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 2rem;
            }
            
            .section-title {
                text-align: center;
                font-size: 2.5rem;
                margin-bottom: 2rem;
                color: #1a1a2e;
            }
            
            .parking-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 2rem;
                margin-bottom: 3rem;
            }
            
            .parking-list {
                background: white;
                border-radius: 15px;
                padding: 2rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .parking-item {
                padding: 1rem;
                border-bottom: 1px solid #eee;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .parking-map {
                background: white;
                border-radius: 15px;
                padding: 2rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 4rem;
                color: #4d96ff;
            }
            
            .zones-info {
                background: white;
                border-radius: 15px;
                padding: 2rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                margin-top: 2rem;
            }
            
            .zone-rules {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 1.5rem;
                margin-top: 1.5rem;
            }
            
            .rule-item {
                background: #f8f9fa;
                padding: 1.5rem;
                border-radius: 10px;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/tariffs">Тарифы</a>
                    <a href="/parking">Парковки</a>
                    <a href="/contact">Контакты</a>
                    ${req.session.userId ? 
                        `<a href="/profile">Личный кабинет</a>
                         <a href="/logout" class="btn">Выйти</a>` : 
                        `<a href="/login" class="btn">Войти</a>`
                    }
                </nav>
            </div>
        </header>

        <div class="parking-page">
            <div class="parking-container">
                <h1 class="section-title">🅿️ Зоны парковки DriveNow</h1>
                
                <div class="parking-grid">
                    <div class="parking-list">
                        <h2 style="margin-bottom: 1.5rem; color: #1a1a2e;">Список зон парковки</h2>
                        <div class="parking-item">
                            <div>
                                <strong>Центральный район</strong>
                                <p style="color: #666; font-size: 0.9rem;">ул. Тверская, 1-50</p>
                            </div>
                            <div style="color: #2ecc71; font-weight: bold;">150 мест</div>
                        </div>
                        <div class="parking-item">
                            <div>
                                <strong>Китай-город</strong>
                                <p style="color: #666; font-size: 0.9rem;">Лубянская пл.</p>
                            </div>
                            <div style="color: #2ecc71; font-weight: bold;">80 мест</div>
                        </div>
                        <div class="parking-item">
                            <div>
                                <strong>Парк Горького</strong>
                                <p style="color: #666; font-size: 0.9rem;">Крымский вал</p>
                            </div>
                            <div style="color: #2ecc71; font-weight: bold;">60 мест</div>
                        </div>
                        <div class="parking-item">
                            <div>
                                <strong>Новый Арбат</strong>
                                <p style="color: #666; font-size: 0.9rem;">ул. Новый Арбат, 1-30</p>
                            </div>
                            <div style="color: #2ecc71; font-weight: bold;">100 мест</div>
                        </div>
                        <div class="parking-item">
                            <div>
                                <strong>ВДНХ</strong>
                                <p style="color: #666; font-size: 0.9rem;">Проспект Мира</p>
                            </div>
                            <div style="color: #2ecc71; font-weight: bold;">120 мест</div>
                        </div>
                    </div>
                    
                    <div class="parking-map">
                        🗺️ Карта парковок
                    </div>
                </div>
                
                <div class="zones-info">
                    <h2 style="margin-bottom: 1.5rem; color: #1a1a2e;">Правила парковки</h2>
                    <div class="zone-rules">
                        <div class="rule-item">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">✅</div>
                            <h3>Бесплатная парковка</h3>
                            <p>В любых разрешенных зонах в пределах города</p>
                        </div>
                        <div class="rule-item">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🕒</div>
                            <h3>Круглосуточно</h3>
                            <p>Парковка доступна 24/7 в специально отведенных местах</p>
                        </div>
                        <div class="rule-item">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📱</div>
                            <h3>Через приложение</h3>
                            <p>Бронирование парковочного места через мобильное приложение</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Страница контактов
app.get('/contact', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Контакты - DriveNow</title>
        <style>
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
            }
            
            .contact-page {
                padding-top: 80px;
                min-height: 100vh;
                background: #f8f9fa;
            }
            
            .contact-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 2rem;
            }
            
            .section-title {
                text-align: center;
                font-size: 2.5rem;
                margin-bottom: 3rem;
                color: #1a1a2e;
            }
            
            .contact-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 3rem;
                margin-bottom: 3rem;
            }
            
            .contact-info {
                background: white;
                border-radius: 15px;
                padding: 3rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .contact-item {
                display: flex;
                align-items: center;
                gap: 1rem;
                margin-bottom: 2rem;
            }
            
            .contact-icon {
                font-size: 2rem;
                width: 60px;
                height: 60px;
                background: #4d96ff;
                color: white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .contact-form {
                background: white;
                border-radius: 15px;
                padding: 3rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .form-group {
                margin-bottom: 1.5rem;
            }
            
            .form-group label {
                display: block;
                margin-bottom: 0.5rem;
                color: #333;
                font-weight: 500;
            }
            
            .form-group input,
            .form-group textarea {
                width: 100%;
                padding: 1rem;
                border: 2px solid #e0e0e0;
                border-radius: 10px;
                font-size: 1rem;
            }
            
            .contact-map {
                background: white;
                border-radius: 15px;
                padding: 2rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                text-align: center;
            }
            
            .map-placeholder {
                height: 300px;
                background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 4rem;
                color: #4d96ff;
                margin-top: 1rem;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/tariffs">Тарифы</a>
                    <a href="/parking">Парковки</a>
                    <a href="/contact">Контакты</a>
                    ${req.session.userId ? 
                        `<a href="/profile">Личный кабинет</a>
                         <a href="/logout" class="btn">Выйти</a>` : 
                        `<a href="/login" class="btn">Войти</a>`
                    }
                </nav>
            </div>
        </header>

        <div class="contact-page">
            <div class="contact-container">
                <h1 class="section-title">📞 Контакты DriveNow</h1>
                
                <div class="contact-grid">
                    <div class="contact-info">
                        <h2 style="margin-bottom: 2rem; color: #1a1a2e;">Свяжитесь с нами</h2>
                        
                        <div class="contact-item">
                            <div class="contact-icon">📍</div>
                            <div>
                                <h3>Адрес офиса</h3>
                                <p>г. Москва, ул. Тверская, 15</p>
                                <p style="color: #666; font-size: 0.9rem;">БЦ "Тверская Плаза", 5 этаж</p>
                            </div>
                        </div>
                        
                        <div class="contact-item">
                            <div class="contact-icon">📞</div>
                            <div>
                                <h3>Телефон</h3>
                                <p>+7 (495) 123-45-67</p>
                                <p style="color: #666; font-size: 0.9rem;">Круглосуточная поддержка</p>
                            </div>
                        </div>
                        
                        <div class="contact-item">
                            <div class="contact-icon">✉️</div>
                            <div>
                                <h3>Email</h3>
                                <p>info@drivenow.ru</p>
                                <p style="color: #666; font-size: 0.9rem;">Для общих вопросов</p>
                            </div>
                        </div>
                        
                        <div class="contact-item">
                            <div class="contact-icon">🕒</div>
                            <div>
                                <h3>Часы работы</h3>
                                <p>Пн-Пт: 9:00-21:00</p>
                                <p>Сб-Вс: 10:00-20:00</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="contact-form">
                        <h2 style="margin-bottom: 2rem; color: #1a1a2e;">Форма обратной связи</h2>
                        <form action="/contact" method="POST">
                            <div class="form-group">
                                <label for="name">Ваше имя</label>
                                <input type="text" id="name" name="name" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="email">Email</label>
                                <input type="email" id="email" name="email" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="phone">Телефон</label>
                                <input type="tel" id="phone" name="phone">
                            </div>
                            
                            <div class="form-group">
                                <label for="message">Сообщение</label>
                                <textarea id="message" name="message" rows="5" required></textarea>
                            </div>
                            
                            <button type="submit" class="btn" style="width: 100%;">Отправить сообщение</button>
                        </form>
                    </div>
                </div>
                
                <div class="contact-map">
                    <h2 style="margin-bottom: 1rem; color: #1a1a2e;">Мы на карте</h2>
                    <div class="map-placeholder">
                        🗺️ Карта проезда
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Страница поддержки
app.get('/support', (req, res) => {
    let html = `
    <!DOCTYPE html>
    <html lang="ru">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Поддержка - DriveNow</title>
        <style>
            .header {
                background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
                color: white;
                padding: 1rem 2rem;
                position: fixed;
                width: 100%;
                top: 0;
                z-index: 1000;
            }
            
            .header-container {
                max-width: 1200px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 1.8rem;
                font-weight: bold;
                color: #4d96ff;
            }
            
            .nav {
                display: flex;
                gap: 2rem;
                align-items: center;
            }
            
            .nav a {
                color: white;
                text-decoration: none;
                font-weight: 500;
            }
            
            .btn {
                background: linear-gradient(135deg, #4d96ff 0%, #357ae8 100%);
                color: white;
                padding: 0.8rem 2rem;
                border-radius: 30px;
                text-decoration: none;
                font-weight: 600;
                border: none;
                cursor: pointer;
            }
            
            .support-page {
                padding-top: 80px;
                min-height: 100vh;
                background: #f8f9fa;
            }
            
            .support-container {
                max-width: 1200px;
                margin: 0 auto;
                padding: 2rem;
            }
            
            .section-title {
                text-align: center;
                font-size: 2.5rem;
                margin-bottom: 3rem;
                color: #1a1a2e;
            }
            
            .support-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 3rem;
                margin-bottom: 3rem;
            }
            
            .support-form {
                background: white;
                border-radius: 15px;
                padding: 3rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .emergency-contacts {
                background: white;
                border-radius: 15px;
                padding: 3rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            
            .emergency-item {
                background: #ffeaa7;
                border-radius: 10px;
                padding: 1.5rem;
                margin-bottom: 1rem;
            }
            
            .instructions {
                background: white;
                border-radius: 15px;
                padding: 3rem;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                margin-top: 2rem;
            }
            
            .instruction-steps {
                margin-top: 2rem;
            }
            
            .step {
                display: flex;
                gap: 1rem;
                margin-bottom: 1.5rem;
            }
            
            .step-number {
                width: 40px;
                height: 40px;
                background: #4d96ff;
                color: white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                flex-shrink: 0;
            }
        </style>
    </head>
    <body>
        <!-- Шапка -->
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <span>🚗</span>
                    <span>DriveNow</span>
                </div>
                <nav class="nav">
                    <a href="/">Главная</a>
                    <a href="/cars">Автомобили</a>
                    <a href="/support">Поддержка</a>
                    ${req.session.userId ? 
                        `<a href="/profile">Личный кабинет</a>
                         <a href="/logout" class="btn">Выйти</a>` : 
                        `<a href="/login" class="btn">Войти</a>`
                    }
                </nav>
            </div>
        </header>

        <div class="support-page">
            <div class="support-container">
                <h1 class="section-title">🆘 Поддержка DriveNow</h1>
                
                <div class="support-grid">
                    <div class="support-form">
                        <h2 style="margin-bottom: 2rem; color: #1a1a2e;">Форма обращения</h2>
                        <form action="/support" method="POST">
                            <div class="form-group">
                                <label for="name">Ваше имя</label>
                                <input type="text" id="name" name="name" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="phone">Телефон</label>
                                <input type="tel" id="phone" name="phone" required>
                            </div>
                            
                            <div class="form-group">
                                <label for="issue">Тип проблемы</label>
                                <select id="issue" name="issue" style="width: 100%; padding: 1rem; border: 2px solid #e0e0e0; border-radius: 10px;">
                                    <option value="technical">Техническая проблема</option>
                                    <option value="booking">Проблема с бронированием</option>
                                    <option value="payment">Проблема с оплатой</option>
                                    <option value="accident">ДТП или авария</option>
                                    <option value="other">Другое</option>
                                </select>
                            </div>
                            
                            <div class="form-group">
                                <label for="description">Описание проблемы</label>
                                <textarea id="description" name="description" rows="5" required></textarea>
                            </div>
                            
                            <button type="submit" class="btn" style="width: 100%;">Отправить обращение</button>
                        </form>
                    </div>
                    
                    <div class="emergency-contacts">
                        <h2 style="margin-bottom: 2rem; color: #1a1a2e;">Экстренные контакты</h2>
                        
                        <div class="emergency-item">
                            <h3 style="margin-bottom: 0.5rem;">📞 Телефон поддержки</h3>
                            <p style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">+7 (495) 123-45-67</p>
                            <p style="color: #666;">Круглосуточно</p>
                        </div>
                        
                        <div class="emergency-item">
                            <h3 style="margin-bottom: 0.5rem;">🚓 ГИБДД</h3>
                            <p style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">112</p>
                            <p style="color: #666;">Экстренный вызов</p>
                        </div>
                        
                        <div class="emergency-item">
                            <h3 style="margin-bottom: 0.5rem;">🏥 Скорая помощь</h3>
                            <p style="font-size: 1.5rem; font-weight: bold; color: #e74c3c;">103</p>
                            <p style="color: #666;">При травмах</p>
                        </div>
                        
                        <div style="margin-top: 2rem;">
                            <h3 style="margin-bottom: 1rem;">📧 Другие способы связи</h3>
                            <p>✉️ support@drivenow.ru - техническая поддержка</p>
                            <p>💬 Telegram: @drivenow_support</p>
                        </div>
                    </div>
                </div>
                
                <div class="instructions">
                    <h2 style="margin-bottom: 1rem; color: #1a1a2e;">Инструкция: что делать в ДТП</h2>
                    
                    <div class="instruction-steps">
                        <div class="step">
                            <div class="step-number">1</div>
                            <div>
                                <h3>Остановитесь и включите аварийку</h3>
                                <p>Остановите автомобиль, включите аварийную сигнализацию и выставьте знак аварийной остановки</p>
                            </div>
                        </div>
                        
                        <div class="step">
                            <div class="step-number">2</div>
                            <div>
                                <h3>Проверьте состояние людей</h3>
                                <p>Убедитесь, что никто не пострадал. При необходимости вызовите скорую помощь (103)</p>
                            </div>
                        </div>
                        
                        <div class="step">
                            <div class="step-number">3</div>
                            <div>
                                <h3>Вызовите ГИБДД и поддержку DriveNow</h3>
                                <p>Позвоните в ГИБДД (112) и в нашу поддержку (+7 495 123-45-67)</p>
                            </div>
                        </div>
                        
                        <div class="step">
                            <div class="step-number">4</div>
                            <div>
                                <h3>Сфотографируйте место ДТП</h3>
                                <p>Сделайте фотографии с разных ракурсов, включая повреждения автомобилей и общую обстановку</p>
                            </div>
                        </div>
                        
                        <div class="step">
                            <div class="step-number">5</div>
                            <div>
                                <h3>Дождитесь помощи</h3>
                                <p>Не покидайте место ДТП до прибытия сотрудников ГИБДД и представителя DriveNow</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
    res.send(html);
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚗 DriveNow запущен!`);
    console.log(`🌐 Откройте в браузере: http://localhost:${PORT}`);
    console.log('\n👥 Тестовые пользователи:');
    console.log('👑 Администратор: admin@drivenow.com / admin123');
    console.log('👤 Пользователь: user@test.com / user123');
    console.log('\n⚙️ Для остановки нажмите Ctrl+C');
});