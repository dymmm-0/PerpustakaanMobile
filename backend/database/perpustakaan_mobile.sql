-- Sistem Informasi Perpustakaan - Kelompok ATEKU
-- Import lewat phpMyAdmin atau: mysql -u root < backend/database/perpustakaan_mobile.sql

CREATE DATABASE IF NOT EXISTS perpustakaan_mobile
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE perpustakaan_mobile;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  member_id VARCHAR(20) DEFAULT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_member_id (member_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS auth_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_auth_tokens_hash (token_hash),
  KEY idx_auth_tokens_user (user_id),
  KEY idx_auth_tokens_expires (expires_at),
  CONSTRAINT fk_auth_tokens_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_name VARCHAR(100) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS books (
  isbn VARCHAR(20) NOT NULL,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(150) NOT NULL,
  publisher VARCHAR(150) NOT NULL,
  `year` SMALLINT UNSIGNED NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  category_id INT UNSIGNED NOT NULL,
  cover_url VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (isbn),
  KEY idx_books_title (title),
  KEY idx_books_author (author),
  KEY idx_books_category (category_id),
  CONSTRAINT fk_books_category FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_books_year CHECK (`year` BETWEEN 1500 AND 2200)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS borrowings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  isbn VARCHAR(20) NOT NULL,
  borrow_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE DEFAULT NULL,
  status ENUM('menunggu', 'disetujui', 'ditolak', 'dikembalikan') NOT NULL DEFAULT 'menunggu',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_borrowings_user (user_id),
  KEY idx_borrowings_isbn (isbn),
  KEY idx_borrowings_status (status),
  CONSTRAINT fk_borrowings_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_borrowings_book FOREIGN KEY (isbn) REFERENCES books (isbn)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed kategori
INSERT INTO categories (category_name) VALUES
  ('Fiksi'),
  ('Non-Fiksi'),
  ('Sastra'),
  ('Sejarah'),
  ('Teknologi'),
  ('Referensi')
ON DUPLICATE KEY UPDATE category_name = VALUES(category_name);

-- Seed admin: admin@perpustakaan.test / admin12345
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Admin Perpustakaan', 'admin@perpustakaan.test',
   '$2y$12$OSgE.keulY8p1ttXUmJhVu6Z.BM4N.B7UzhJ2a1GLrJs7TqR27Cla', 'admin')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Seed koleksi awal dari buku/buku_perpustakaan.json (12 buku, cover lokal di mobile/assets/covers)
INSERT INTO books (isbn, title, author, publisher, `year`, stock, category_id, cover_url, created_at) VALUES
  ('978-979-407-168-7', 'Azab dan Sengsara', 'Merari Siregar', 'Balai Pustaka', 2011, 5, 1, NULL, NOW() - INTERVAL 0 DAY),
  ('978-979-407-167-0', 'Sitti Nurbaya: Kasih Tak Sampai', 'Marah Rusli', 'Balai Pustaka', 2008, 4, 1, NULL, NOW() - INTERVAL 1 DAY),
  ('978-979-407-063-5', 'Habis Gelap Terbitlah Terang', 'R.A. Kartini', 'Balai Pustaka', 2009, 6, 2, NULL, NOW() - INTERVAL 2 DAY),
  ('978-602-1289-23-5', 'Tokoh Pemikir Karakter Bangsa', 'Rhoma Dwi Aria Yuliantri, Jajat Burhanudin, Muhamad Dirga Fawakih, Setyadi Sulaiman, M. Nursam', 'Direktorat Sejarah dan Nilai Budaya, Direktorat Jenderal Kebudayaan, Kementerian Pendidikan dan Kebudayaan', 2015, 3, 2, NULL, NOW() - INTERVAL 3 DAY),
  ('978-602-427-101-5', 'Bahasa Indonesia Kelas XII', 'Maman Suryaman, Suherli, Istiqomah', 'Pusat Kurikulum dan Perbukuan, Balitbang, Kemendikbud', 2018, 8, 6, NULL, NOW() - INTERVAL 4 DAY),
  ('978-623-388-329-0', 'Matematika untuk SMA/MA/SMK/MAK Kelas XI (Edisi Revisi)', 'Dicky Susanto, Savitri K. Sihombing, Marianna Magdalena Radjawane, Yulian Candra, Daniel Sinambela', 'Pusat Perbukuan', 2024, 7, 6, NULL, NOW() - INTERVAL 5 DAY),
  ('979-8-238-01342-8', 'Pride and Prejudice', 'Jane Austen', 'Project Gutenberg', 1998, 5, 3, NULL, NOW() - INTERVAL 6 DAY),
  ('979-8-238-19002-0', 'Alice''s Adventures Under Ground', 'Lewis Carroll', 'Project Gutenberg', 2006, 4, 3, NULL, NOW() - INTERVAL 7 DAY),
  ('978-602-427-124-4', 'Sejarah Indonesia Semester 1 Kelas XI', 'Sardiman AM, Amurwani Dwi Lestariningsih', 'Pusat Kurikulum dan Perbukuan, Balitbang, Kemendikbud', 2017, 6, 4, NULL, NOW() - INTERVAL 8 DAY),
  ('978-623-388-489-1', 'Sejarah untuk SMA/MA/SMK/MAK Kelas XI (Edisi Revisi)', 'Martina Safitry, Indah Wahyu Puji Utami, Wahyu Djoko Sulistyo', 'Pusat Perbukuan, Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi', 2024, 5, 4, NULL, NOW() - INTERVAL 9 DAY),
  ('978-602-244-861-7', 'Informatika untuk SMA Kelas XI', 'Auzi Asfarian, Paulina H. Prima Rosa, Irya Wisnubhadra, Mushtofa, Dean Apriana Ramadhan', 'Pusat Perbukuan, Badan Standar, Kurikulum, dan Asesmen Pendidikan, Kemendikbudristek', 2021, 9, 5, NULL, NOW() - INTERVAL 10 DAY),
  ('978-634-00-3299-4', 'Informatika untuk SMP/MTs Kelas IX (Edisi Revisi)', 'Erlangga, Erna Piantari, Khairur Rosyidi', 'Pusat Perbukuan, Kementerian Pendidikan Dasar dan Menengah', 2025, 8, 5, NULL, NOW() - INTERVAL 11 DAY)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  author = VALUES(author),
  publisher = VALUES(publisher),
  `year` = VALUES(`year`),
  stock = VALUES(stock),
  category_id = VALUES(category_id);
