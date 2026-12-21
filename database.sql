-- CareConnect - struktur database
-- PERHATIAN: file UTS asli hanya berisi komentar tanpa CREATE TABLE. Struktur di bawah ini
-- DIREKONSTRUKSI dari query di folder models/ dan controllers/. Jika kamu punya export asli
-- dari phpMyAdmin, ganti isi file ini dengan export tersebut.

CREATE DATABASE IF NOT EXISTS CareConnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE CareConnect;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','caregiver') NOT NULL DEFAULT 'caregiver',
  phone VARCHAR(20) NULL,
  address VARCHAR(255) NULL,
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS residents (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  tanggal_lahir DATE NOT NULL,
  jenis_kelamin ENUM('Laki-laki','Perempuan') NOT NULL,
  alamat VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NULL,
  family_contact_name VARCHAR(100) NULL,
  family_contact_phone VARCHAR(20) NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'At Home',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS care_assignments (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  resident_id INT UNSIGNED NOT NULL,
  caregiver_id INT UNSIGNED NOT NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_resident (resident_id),
  FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
  FOREIGN KEY (caregiver_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS activity_events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  resident_id INT UNSIGNED NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  description VARCHAR(255) NULL,
  occurred_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  source VARCHAR(30) NOT NULL DEFAULT 'simulation',
  FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS alerts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  resident_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NULL,
  alert_type VARCHAR(50) NOT NULL,
  severity ENUM('Low','Medium','High','Critical') NOT NULL,
  status ENUM('Pending','Handled') NOT NULL DEFAULT 'Pending',
  message VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (resident_id) REFERENCES residents(id) ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES activity_events(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS alert_actions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  alert_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  action_type ENUM('Acknowledged','Resolved') NOT NULL,
  action_note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (alert_id) REFERENCES alerts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
