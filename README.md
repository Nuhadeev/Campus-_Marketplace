# Campus Market

A multi-role university student marketplace web application built with **HTML5**, **CSS3**, **JavaScript (AJAX/JSON)**, **PHP**, and **MySQL**, designed to run locally on **Laragon**.

## Features

- **Role-Based Access Control:** Supports `buyer`, `seller`, and `admin` roles with PHP session authentication (`$_SESSION`).
- **Marketplace & Live Filtering:** Browse active listings, search by keyword, filter by category, and sort by price or newest items without full page reloads.
- **Listing Management:** Verified sellers can create, edit, mark items as `sold`, or delete their own listings.
- **Seller Upgrade Workflow:** Buyers can submit a request to become a seller, which admins can review (`approved` / `rejected`).
- **Admin Dashboard:** Manage seller upgrade requests, block or unblock user accounts, and moderate marketplace listings.
- **Dual Validation & Security:** Client-side validation using Regular Expressions (`validation.js`) paired with server-side validation, prepared statements (`mysqli`), and safe DOM rendering.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`XMLHttpRequest`, DOM API)
- **Backend:** PHP (Procedural with JSON endpoints)
- **Database:** MySQL (`mysqli`)
- **Local Server Environment:** Laragon (Apache + MySQL + PHP)

## Project Structure

```text
campus-market/
├── index.html                 # Main marketplace storefront
├── login.html                 # User login page
├── register.html              # New user registration page
├── add_listing.html           # Create / edit product listing form
├── listing_details.html       # Single product details view
├── seller_request.html        # Buyer request to become a seller
├── admin_dashboard.html       # Admin management panel
├── database.sql               # Database schema and initial seed data
├── assets/
│   ├── css/
│   │   └── style.css          # Responsive application styles
│   └── js/
│       ├── script.js          # AJAX helper, DOM rendering & UI logic
│       └── validation.js      # Client-side form validation rules
└── backend/
    ├── config.php             # Session init & MySQL database connection
    ├── session.php            # Current session & role verification
    ├── login.php              # User authentication endpoint
    ├── register.php           # Account creation endpoint
    ├── logout.php             # Session termination endpoint
    ├── listings.php           # CRUD, search, filter & sort endpoints
    ├── seller_requests.php    # Seller upgrade request endpoint
    └── admin.php              # Admin actions (approve/reject/block)
Setup & Installation (Laragon)
Move Project to Laragon Web Root

Copy the project folder into your Laragon www directory:

Plaintext
C:\laragon\www\campus-market
Start Laragon Services

Open Laragon and click Start All to launch Apache and MySQL.

Create & Import the Database

Open HeidiSQL (via Laragon's Database button) or phpMyAdmin (http://localhost/phpmyadmin).

Create a new database named campus_market (collation: utf8mb4_unicode_ci).

Import database.sql into campus_market.

Verify Database Configuration

Open backend/config.php and confirm the local Laragon credentials match your setup (default Laragon MySQL user is root with an empty password ""):

PHP
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "campus_market";
Run the Application

Open your browser and navigate to:

Plaintext
http://localhost/campus-market/
