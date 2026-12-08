CREATE DATABASE IF NOT EXISTS campus_market CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_market;

DROP TABLE IF EXISTS listings;
DROP TABLE IF EXISTS seller_requests;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('buyer', 'seller', 'admin') DEFAULT 'buyer',
    status ENUM('active', 'blocked') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    icon VARCHAR(20) NOT NULL
);

CREATE TABLE listings (
    listing_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    item_condition ENUM('new', 'used') NOT NULL,
    image VARCHAR(255) DEFAULT '',
    status ENUM('active', 'sold') DEFAULT 'active',
    created_at DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE CASCADE
);

CREATE TABLE seller_requests (
    request_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    requested_at DATE NOT NULL,
    reviewed_at DATE DEFAULT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

INSERT INTO categories (category_id, name, icon) VALUES
(1, 'Books', '📚'),
(2, 'Gadgets', '🎧'),
(3, 'Furniture', '🪑'),
(4, 'Clothing', '👕'),
(5, 'Other', '📦');

INSERT INTO users (user_id, full_name, email, phone, password, role, status) VALUES
(1, 'Admin', 'admin@campus.edu', '0500000000', 'Admin1234', 'admin', 'active'),
(2, 'Sara Student', 'student@campus.edu', '0551234567', 'Student123', 'buyer', 'active'),
(3, 'Layla M.', 'seller@campus.edu', '0559876543', 'Seller123', 'seller', 'active'),
(4, 'Noura A.', 'noura@campus.edu', '0561112233', 'Seller123', 'seller', 'active'),
(5, 'Reem K.', 'reem@campus.edu', '0544455566', 'Seller123', 'seller', 'active'),
(6, 'Maha S.', 'maha@campus.edu', '0533322211', 'Seller123', 'seller', 'active'),
(7, 'Huda F.', 'huda@campus.edu', '0577788899', 'Student123', 'buyer', 'active'),
(8, 'Ali R.', 'ali@campus.edu', '0522233344', 'Student123', 'buyer', 'active'),
(9, 'Spam User', 'spam@campus.edu', '0500000001', 'Spam12345', 'seller', 'active');

INSERT INTO listings (listing_id, user_id, category_id, title, description, price, item_condition, image, status, created_at) VALUES
(1, 3, 1, 'Database Systems Textbook', 'CS381 textbook, 7th edition. Few highlights, no torn pages.', 90, 'used', '', 'active', '2026-10-20'),
(2, 3, 2, 'Wireless Headphones', 'Bluetooth headphones used for one semester. Includes charging cable.', 150, 'used', '', 'active', '2026-10-21'),
(3, 5, 2, 'Study Desk Lamp', 'LED lamp with three brightness levels. Works perfectly.', 35, 'used', '', 'active', '2026-10-22'),
(4, 4, 1, 'Calculus Early Transcendentals', 'Some wear on the cover but all pages are intact.', 60, 'used', '', 'active', '2026-10-23'),
(5, 5, 3, 'Small Bookshelf', 'Three-shelf wooden bookshelf. Pickup from the dorm area.', 120, 'used', '', 'active', '2026-10-24'),
(6, 6, 4, 'Lab Coat (Size M)', 'Worn twice. Clean and ironed.', 40, 'used', '', 'active', '2026-10-25'),
(7, 3, 2, 'Scientific Calculator', 'Casio scientific calculator with cover. Allowed in exams.', 55, 'used', '', 'active', '2026-10-26'),
(8, 9, 5, 'Free iPhone (click here!!)', 'Send your password to get a free phone right now.', 1, 'new', '', 'active', '2026-10-27'),
(9, 4, 3, 'Desk Chair', 'Comfortable chair, sold to a classmate.', 80, 'used', '', 'sold', '2026-10-19');

INSERT INTO seller_requests (request_id, user_id, message, status, requested_at, reviewed_at) VALUES
(1, 3, 'I want to sell my used textbooks and gadgets.', 'approved', '2026-10-01', '2026-10-02'),
(2, 4, 'I have books and furniture to sell.', 'approved', '2026-10-02', '2026-10-03'),
(3, 5, 'I want to sell home items I do not need.', 'approved', '2026-10-03', '2026-10-04'),
(4, 6, 'I sell clothes and lab equipment.', 'approved', '2026-10-04', '2026-10-05'),
(5, 9, 'I sell phones and gadgets.', 'approved', '2026-10-05', '2026-10-06'),
(6, 7, 'I want to sell my engineering books and a calculator.', 'pending', '2026-11-05', NULL),
(7, 8, 'I have a small fridge and a desk to sell before graduation.', 'pending', '2026-11-06', NULL);
