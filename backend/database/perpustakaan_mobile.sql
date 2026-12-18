-- Sistem Informasi Perpustakaan - Kelompok ATEKU
-- Import lewat phpMyAdmin atau: mysql -u root < backend/database/perpustakaan_mobile.sql

CREATE DATABASE IF NOT EXISTS perpustakaan_mobile
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE perpustakaan_mobile;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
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

-- Seed koleksi awal (boleh dihapus/diubah lewat aplikasi)
INSERT INTO books (isbn, title, author, publisher, `year`, stock, category_id, cover_url, created_at) VALUES
  ('9786020000015', 'The Half Known Life', 'Pico Iyer', 'Riverhead Books', 2022, 3, 2, NULL, NOW() - INTERVAL 0 DAY),
  ('9786020000022', 'Pilgrim at Tinker Creek', 'Annie Dillard', 'Harper Perennial', 1974, 2, 2, NULL, NOW() - INTERVAL 1 DAY),
  ('9786020000039', 'A Room of One''s Own', 'Virginia Woolf', 'Hogarth Press', 1929, 4, 3, NULL, NOW() - INTERVAL 2 DAY),
  ('9786020000046', 'Letters to a Young Poet', 'Rainer Maria Rilke', 'Insel Verlag', 1929, 1, 3, NULL, NOW() - INTERVAL 3 DAY),
  ('9786020000053', 'Walden', 'Henry David Thoreau', 'Ticknor and Fields', 1854, 2, 3, NULL, NOW() - INTERVAL 4 DAY),
  ('9786020000060', 'Solitude: A Return to the Self', 'Anthony Storr', 'HarperCollins', 1988, 3, 2, NULL, NOW() - INTERVAL 5 DAY)
ON DUPLICATE KEY UPDATE title = VALUES(title);
