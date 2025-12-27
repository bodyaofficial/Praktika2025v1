const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const db = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Сессии
app.use(session({
    secret: process.env.SESSION_SECRET || 'drivenow-secret-key-2025',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 часа
    }
}));

// Middleware для проверки авторизации
async function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    
    try {
        const user = await db.getUserById(req.session.userId);
        if (!user || user.status !== 'active') {
            req.session.destroy();
            return res.redirect('/login');
        }
        next();
    } catch (error) {
        console.error('Ошибка проверки авторизации:', error);
        res.status(500).send('Ошибка сервера');
    }
}

async function requireAdmin(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    
    try {
        const user = await db.getUserById(req.session.userId);
        if (!user || user.role !== 'admin') {
            return res.status(403).send('Доступ запрещен');
        }
        next();
    } catch (error) {
        console.error('Ошибка проверки администратора:', error);
        res.status(500).send('Ошибка сервера');
    }
}

// Маршруты API

// Регистрация
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password, phone, license, passport } = req.body;
        
        // Проверяем, существует ли пользователь
        const existingUser = await db.getUserByEmail(email);
        if (existingUser) {
            return res.status(400).json({ 
                success: false, 
                message: 'Пользователь с таким email уже существует' 
            });
        }
        
        // Хешируем пароль
        const password_hash = bcrypt.hashSync(password, 10);
        
        // Создаем пользователя
        const userId = await db.createUser({
            email,
            password_hash,
            name,
            phone,
            license,
            passport
        });
        
        res.json({ 
            success: true, 
            message: 'Регистрация успешна! Ожидайте проверки документов.',
            userId 
        });
        
    } catch (error) {
        console.error('Ошибка регистрации:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка сервера при регистрации' 
        });
    }
});

// Вход
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Ищем пользователя
        const user = await db.getUserByEmail(email);
        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Неверный email или пароль' 
            });
        }
        
        // Проверяем пароль
        const isValidPassword = bcrypt.compareSync(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ 
                success: false, 
                message: 'Неверный email или пароль' 
            });
        }
        
        // Проверяем статус аккаунта
        if (user.status !== 'active') {
            return res.status(403).json({ 
                success: false, 
                message: 'Аккаунт не активирован или заблокирован' 
            });
        }
        
        // Устанавливаем сессию
        req.session.userId = user.id;
        req.session.userName = user.name;
        req.session.role = user.role;
        req.session.isAdmin = user.role === 'admin';
        
        res.json({ 
            success: true, 
            message: 'Вход выполнен успешно',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
        
    } catch (error) {
        console.error('Ошибка входа:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка сервера при входе' 
        });
    }
});

// Получение автомобилей
app.get('/api/cars', async (req, res) => {
    try {
        const filters = {};
        
        if (req.query.status) {
            filters.status = req.query.status;
        }
        
        if (req.query.brand) {
            filters.brand = req.query.brand;
        }
        
        const cars = await db.getCars(filters);
        res.json({ success: true, data: cars });
        
    } catch (error) {
        console.error('Ошибка получения автомобилей:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка сервера' 
        });
    }
});

// Бронирование автомобиля
app.post('/api/bookings', requireAuth, async (req, res) => {
    try {
        const { carId } = req.body;
        
        // Проверяем доступность автомобиля
        const car = await db.getCarById(carId);
        if (!car || car.status !== 'available') {
            return res.status(400).json({ 
                success: false, 
                message: 'Автомобиль недоступен для бронирования' 
            });
        }
        
        // Создаем бронирование
        const bookingId = await db.createBooking({
            userId: req.session.userId,
            carId: carId,
            totalPrice: car.price_per_minute * 120 // Пример: 2 часа
        });
        
        res.json({ 
            success: true, 
            message: 'Автомобиль успешно забронирован',
            bookingId,
            car: {
                brand: car.brand,
                model: car.model,
                license_plate: car.license_plate
            }
        });
        
    } catch (error) {
        console.error('Ошибка бронирования:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка сервера при бронировании' 
        });
    }
});

// Получение бронирований пользователя
app.get('/api/my-bookings', requireAuth, async (req, res) => {
    try {
        const bookings = await db.getUserBookings(req.session.userId);
        res.json({ success: true, data: bookings });
        
    } catch (error) {
        console.error('Ошибка получения бронирований:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка сервера' 
        });
    }
});

// Получение тарифов
app.get('/api/tariffs', async (req, res) => {
    try {
        const tariffs = await db.getTariffs();
        res.json({ success: true, data: tariffs });
        
    } catch (error) {
        console.error('Ошибка получения тарифов:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Ошибка сервера' 
        });
    }
});

// Выход
app.get('/api/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true, message: 'Выход выполнен успешно' });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚗 DriveNow запущен!`);
    console.log(`🌐 Сервер: http://localhost:${PORT}`);
    console.log(`🗄️  База данных: ${process.env.DB_NAME}@${process.env.DB_HOST}`);
});

// Обработка завершения работы
process.on('SIGINT', async () => {
    console.log('\n🛑 Остановка сервера...');
    await db.close();
    process.exit(0);
});