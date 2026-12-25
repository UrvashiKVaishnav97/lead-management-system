CREATE DATABASE lms; USE lms;
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL, role ENUM('admin','user') NOT NULL DEFAULT 'user',
  is_active TINYINT NOT NULL DEFAULT 1, token CHAR(64) NULL, token_expires DATETIME NULL);
CREATE TABLE statuses (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(50) NOT NULL UNIQUE, is_active TINYINT NOT NULL DEFAULT 1);
CREATE TABLE leads (
  id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, country_code VARCHAR(5) NOT NULL,
  phone VARCHAR(15) NOT NULL, status_id INT NOT NULL, created_by INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_phone (country_code, phone),
  FOREIGN KEY (status_id) REFERENCES statuses(id), FOREIGN KEY (created_by) REFERENCES users(id));
CREATE TABLE lead_updates (
  id INT AUTO_INCREMENT PRIMARY KEY, lead_id INT NOT NULL, status_id INT NOT NULL, message TEXT NOT NULL,
  next_date DATE NULL, created_by INT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (status_id) REFERENCES statuses(id), FOREIGN KEY (created_by) REFERENCES users(id));
INSERT INTO statuses (name) VALUES ('New'),('Contacted'),('Interested'),('Follow-up'),('Converted'),('Not Interested');
INSERT INTO users (name,email,password,role) VALUES ('Admin','admin@test.com','$2y$12$Y9TyFEqdoqE3iwXcoafGDOfWLQZcQiJIvhbqVd8nWdQqY4XoOCxAS','admin'),('User','user@test.com','$2y$12$i3PmIrUthW.He28QuAxAAuxoO6pgmyEvowRq8kYvGoPozTq397T2y','user');
