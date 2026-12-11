-- =================================================================
-- NexusWellness SaaS Platform - MySQL Relational Schema
-- Database: wellness_platform
-- =================================================================

CREATE DATABASE IF NOT EXISTS wellness_platform
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wellness_platform;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('ADMIN', 'PROFESSIONAL', 'CLINIC', 'CLIENT') NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone_number VARCHAR(50),
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- 2. Professional Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  suggested_theme VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  INDEX idx_categories_slug (slug)
) ENGINE=InnoDB;

-- 3. Professional Profiles (Tenants)
CREATE TABLE IF NOT EXISTS professional_profiles (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) UNIQUE NOT NULL,
  slug VARCHAR(150) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  license_number VARCHAR(100),
  experience_years INT DEFAULT 0,
  biography TEXT,
  qualifications JSON,
  specialties JSON,
  categories JSON,
  clinic_id VARCHAR(64),
  verification_status ENUM('PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED') DEFAULT 'PENDING',
  verification_notes TEXT,
  address VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  postal_code VARCHAR(30),
  country VARCHAR(100) NOT NULL,
  rating DECIMAL(3, 2) DEFAULT 5.00,
  review_count INT DEFAULT 0,
  is_accepting_new_clients BOOLEAN DEFAULT TRUE,
  schedule JSON,
  customization JSON,
  social_links JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_prof_city (city),
  INDEX idx_prof_status (verification_status)
) ENGINE=InnoDB;

-- 4. Specialized Clinics Table
CREATE TABLE IF NOT EXISTS clinics (
  id VARCHAR(64) PRIMARY KEY,
  owner_user_id VARCHAR(64) NOT NULL,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  registration_number VARCHAR(100),
  description TEXT,
  logo_url TEXT,
  cover_image_url TEXT,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  postal_code VARCHAR(30) NOT NULL,
  country VARCHAR(100) NOT NULL,
  phone_number VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  website VARCHAR(255),
  specialties JSON,
  verification_status ENUM('PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED') DEFAULT 'PENDING',
  staff_member_ids JSON,
  schedule JSON,
  customization JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_clinic_city (city)
) ENGINE=InnoDB;

-- 5. Services & Tarifs Table
CREATE TABLE IF NOT EXISTS services (
  id VARCHAR(64) PRIMARY KEY,
  professional_id VARCHAR(64) NOT NULL,
  clinic_id VARCHAR(64),
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL,
  description TEXT,
  duration_minutes INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'EUR',
  consultation_type ENUM('IN_PERSON', 'VIDEO', 'HYBRID') NOT NULL,
  category VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_services_prof (professional_id),
  INDEX idx_services_price (price)
) ENGINE=InnoDB;

-- 6. Consultations & Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR(64) PRIMARY KEY,
  client_id VARCHAR(64) NOT NULL,
  client_name VARCHAR(150) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  client_phone VARCHAR(50),
  professional_id VARCHAR(64) NOT NULL,
  professional_name VARCHAR(150) NOT NULL,
  clinic_id VARCHAR(64),
  service_id VARCHAR(64) NOT NULL,
  service_title VARCHAR(200) NOT NULL,
  appointment_date DATE NOT NULL,
  start_time VARCHAR(10) NOT NULL,
  end_time VARCHAR(10) NOT NULL,
  duration_minutes INT NOT NULL,
  consultation_type ENUM('IN_PERSON', 'VIDEO', 'HYBRID') NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'EUR',
  status ENUM('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
  client_notes TEXT,
  professional_notes TEXT,
  meeting_link TEXT,
  cancellation_reason TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_apt_date (appointment_date),
  INDEX idx_apt_prof (professional_id),
  INDEX idx_apt_client (client_id),
  INDEX idx_apt_status (status)
) ENGINE=InnoDB;

-- 7. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('APPOINTMENT_BOOKED', 'APPOINTMENT_STATUS', 'VERIFICATION_UPDATE', 'SYSTEM') NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notif_user (user_id)
) ENGINE=InnoDB;

-- 8. Client Favorites Table
CREATE TABLE IF NOT EXISTS favorites (
  id VARCHAR(64) PRIMARY KEY,
  client_id VARCHAR(64) NOT NULL,
  professional_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_fav (client_id, professional_id)
) ENGINE=InnoDB;
