// database.js
const mysql = require('mysql2/promise');
require('dotenv').config();

class Database {
    constructor() {
        this.pool = null;
        this.init();
    }

    async init() {
        try {
            this.pool = mysql.createPool({
                host: process.env.DB_HOST || 'localhost',
                user: process.env.DB_USER || 'drivenow_user',
                password: process.env.DB_PASSWORD || 'secure_password_123',
                database: process.env.DB_NAME || 'drivenow_db',
                port: process.env.DB_PORT || 3306,
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0,
                enableKeepAlive: true,
                keepAliveInitialDelay: 0
            });

            // Тестируем подключение
            const connection = await this.pool.getConnection();
            console.log('✅ База данных подключена успешно');
            connection.release();
            
            // Создаем таблицы если их нет
            await this.createTables();
            
        } catch (error) {
            console.error('❌ Ошибка подключения к БД:', error.message);
            process.exit(1);
        }
    }

    async createTables() {
        try {
            await this.pool.execute(`
                -- Пользователи
                CREATE TABLE IF NOT EXISTS users (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    email VARCHAR(100) UNIQUE NOT NULL,
                    password_hash VARCHAR(255) NOT NULL,
                    name VARCHAR(100) NOT NULL,
                    phone VARCHAR(20),
                    avatar VARCHAR(10) DEFAULT '👤',
                    role ENUM('user', 'admin') DEFAULT 'user',
                    passport_number VARCHAR(50),
                    license_number VARCHAR(50),
                    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    status ENUM('pending', 'active', 'blocked', 'suspended') DEFAULT 'pending',
                    total_trips INT DEFAULT 0,
                    total_spent DECIMAL(10, 2) DEFAULT 0,
                    rating DECIMAL(3, 2) DEFAULT 5.00,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_email (email),
                    INDEX idx_status (status),
                    INDEX idx_phone (phone)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `);

            await this.pool.execute(`
                -- Автомобили
                CREATE TABLE IF NOT EXISTS cars (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    brand VARCHAR(50) NOT NULL,
                    model VARCHAR(50) NOT NULL,
                    year YEAR NOT NULL,
                    license_plate VARCHAR(20) UNIQUE NOT NULL,
                    color VARCHAR(30),
                    seats INT DEFAULT 5,
                    transmission ENUM('automatic', 'manual') DEFAULT 'automatic',
                    fuel_level DECIMAL(5, 2) DEFAULT 100.00,
                    current_lat DECIMAL(10, 8),
                    current_lng DECIMAL(11, 8),
                    current_address VARCHAR(255),
                    price_per_minute DECIMAL(8, 2) NOT NULL,
                    status ENUM('available', 'booked', 'in_trip', 'maintenance') DEFAULT 'available',
                    image VARCHAR(10) DEFAULT '🚗',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_status (status),
                    INDEX idx_brand_model (brand, model)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `);

            await this.pool.execute(`
                -- Тарифы
                CREATE TABLE IF NOT EXISTS tariffs (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    name VARCHAR(50) NOT NULL,
                    description TEXT,
                    price_per_minute DECIMAL(8, 2) NOT NULL,
                    deposit DECIMAL(10, 2) NOT NULL,
                    features JSON,
                    is_active BOOLEAN DEFAULT TRUE,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `);

            await this.pool.execute(`
                -- Бронирования
                CREATE TABLE IF NOT EXISTS bookings (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    user_id INT NOT NULL,
                    car_id INT NOT NULL,
                    start_time DATETIME NOT NULL,
                    end_time DATETIME,
                    total_price DECIMAL(10, 2) DEFAULT 0,
                    status ENUM('pending', 'active', 'completed', 'cancelled') DEFAULT 'pending',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                    FOREIGN KEY (car_id) REFERENCES cars(id) ON DELETE CASCADE,
                    INDEX idx_user_id (user_id),
                    INDEX idx_status (status)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `);

            await this.pool.execute(`
                -- Платежи
                CREATE TABLE IF NOT EXISTS payments (
                    id INT PRIMARY KEY AUTO_INCREMENT,
                    user_id INT NOT NULL,
                    booking_id INT,
                    amount DECIMAL(10, 2) NOT NULL,
                    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
                    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
                    INDEX idx_user_id (user_id),
                    INDEX idx_status (status)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            `);

            console.log('✅ Таблицы созданы успешно');
            
            // Вставляем тестовые данные если таблицы пустые
            await this.seedData();
            
        } catch (error) {
            console.error('❌ Ошибка создания таблиц:', error.message);
        }
    }

    async seedData() {
        try {
            // Проверяем, есть ли уже пользователи
            const [users] = await this.pool.execute('SELECT COUNT(*) as count FROM users');
            if (users[0].count > 0) {
                return; // Данные уже есть
            }

            // Вставляем тестовых пользователей
            await this.pool.execute(`
                INSERT INTO users (email, password_hash, name, phone, role, status, license_number) VALUES
                ('admin@drivenow.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye7YwB2Vp6lb6s7R3lH6Z8QpKd6gD1XqK', 'Администратор DriveNow', '+7 (999) 123-45-67', 'admin', 'active', '1234567890'),
                ('user@test.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye7YwB2Vp6lb6s7R3lH6Z8QpKd6gD1XqK', 'Иван Петров', '+7 (999) 987-65-43', 'user', 'active', '9876543210')
            `);

            // Вставляем автомобили
            await this.pool.execute(`
                INSERT INTO cars (brand, model, year, license_plate, color, seats, transmission, fuel_level, price_per_minute, current_address, image) VALUES
                ('Toyota', 'Camry', 2023, 'А123ВС77', '#3498db', 5, 'automatic', 85, 15, 'ул. Тверская, 15', '🚗'),
                ('Kia', 'Rio', 2022, 'В456ОР77', '#e74c3c', 5, 'manual', 45, 12, 'ул. Арбат, 20', '🚙'),
                ('Hyundai', 'Solaris', 2023, 'С789ТУ77', '#2ecc71', 5, 'automatic', 90, 13, 'Китай-город', '🚘'),
                ('Renault', 'Logan', 2022, 'Е321КХ77', '#9b59b6', 5, 'manual', 30, 10, 'Парк Горького', '🚙'),
                ('Volkswagen', 'Polo', 2023, 'Н654МР77', '#f39c12', 5, 'automatic', 75, 14, 'ул. Новый Арбат, 10', '🚗')
            `);

            // Вставляем тарифы
            await this.pool.execute(`
                INSERT INTO tariffs (name, description, price_per_minute, deposit, features) VALUES
                ('Эконом', 'Бюджетные автомобили для города', 10, 5000, '["Toyota Camry", "Kia Rio", "Бензин включен", "Страховка ОСАГО"]'),
                ('Комфорт', 'Комфортабельные седаны и кроссоверы', 15, 10000, '["Hyundai Solaris", "Renault Logan", "Полный бак", "Премиум-страховка"]'),
                ('Бизнес', 'Автомобили бизнес-класса', 25, 20000, '["Volkswagen Polo", "Консьерж-сервис", "VIP-поддержка", "Бесплатная мойка"]')
            `);

            console.log('✅ Тестовые данные добавлены');
            
        } catch (error) {
            console.error('❌ Ошибка добавления тестовых данных:', error.message);
        }
    }

    // Методы для работы с пользователями
    async getUserByEmail(email) {
        try {
            const [rows] = await this.pool.execute(
                'SELECT * FROM users WHERE email = ?',
                [email]
            );
            return rows[0] || null;
        } catch (error) {
            console.error('Ошибка получения пользователя:', error);
            return null;
        }
    }

    async getUserById(id) {
        try {
            const [rows] = await this.pool.execute(
                'SELECT id, email, name, phone, role, avatar, status, total_trips, total_spent, rating FROM users WHERE id = ?',
                [id]
            );
            return rows[0] || null;
        } catch (error) {
            console.error('Ошибка получения пользователя:', error);
            return null;
        }
    }

    async createUser(userData) {
        try {
            const [result] = await this.pool.execute(
                `INSERT INTO users (email, password_hash, name, phone, license_number, passport_number, status) 
                 VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
                [
                    userData.email,
                    userData.password_hash,
                    userData.name,
                    userData.phone,
                    userData.license,
                    userData.passport
                ]
            );
            return result.insertId;
        } catch (error) {
            console.error('Ошибка создания пользователя:', error);
            throw error;
        }
    }

    // Методы для работы с автомобилями
    async getCars(filters = {}) {
        try {
            let query = 'SELECT * FROM cars WHERE 1=1';
            const params = [];

            if (filters.status) {
                query += ' AND status = ?';
                params.push(filters.status);
            }

            if (filters.brand) {
                query += ' AND brand = ?';
                params.push(filters.brand);
            }

            if (filters.min_price && filters.max_price) {
                query += ' AND price_per_minute BETWEEN ? AND ?';
                params.push(filters.min_price, filters.max_price);
            }

            query += ' ORDER BY created_at DESC';

            const [rows] = await this.pool.execute(query, params);
            return rows;
        } catch (error) {
            console.error('Ошибка получения автомобилей:', error);
            return [];
        }
    }

    async getCarById(id) {
        try {
            const [rows] = await this.pool.execute(
                'SELECT * FROM cars WHERE id = ?',
                [id]
            );
            return rows[0] || null;
        } catch (error) {
            console.error('Ошибка получения автомобиля:', error);
            return null;
        }
    }

    // Методы для бронирований
    async createBooking(bookingData) {
        try {
            const [result] = await this.pool.execute(
                `INSERT INTO bookings (user_id, car_id, start_time, total_price, status) 
                 VALUES (?, ?, ?, ?, 'active')`,
                [
                    bookingData.userId,
                    bookingData.carId,
                    new Date(),
                    bookingData.totalPrice || 0
                ]
            );

            // Обновляем статус автомобиля
            await this.pool.execute(
                'UPDATE cars SET status = "booked" WHERE id = ?',
                [bookingData.carId]
            );

            return result.insertId;
        } catch (error) {
            console.error('Ошибка создания бронирования:', error);
            throw error;
        }
    }

    async getUserBookings(userId) {
        try {
            const [rows] = await this.pool.execute(
                `SELECT b.*, c.brand, c.model, c.license_plate 
                 FROM bookings b 
                 JOIN cars c ON b.car_id = c.id 
                 WHERE b.user_id = ? 
                 ORDER BY b.created_at DESC`,
                [userId]
            );
            return rows;
        } catch (error) {
            console.error('Ошибка получения бронирований:', error);
            return [];
        }
    }

    // Методы для тарифов
    async getTariffs() {
        try {
            const [rows] = await this.pool.execute(
                'SELECT * FROM tariffs WHERE is_active = TRUE'
            );
            return rows;
        } catch (error) {
            console.error('Ошибка получения тарифов:', error);
            return [];
        }
    }

    // Закрыть соединение с БД
    async close() {
        if (this.pool) {
            await this.pool.end();
            console.log('🔌 Соединение с БД закрыто');
        }
    }
}

// Создаем и экспортируем экземпляр базы данных
const db = new Database();
module.exports = db;