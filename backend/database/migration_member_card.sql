-- Migrasi Kartu Anggota Digital untuk database yang sudah berjalan.
-- Jalankan sekali: mysql -u root < backend/database/migration_member_card.sql
USE perpustakaan_mobile;

ALTER TABLE users
  ADD COLUMN member_id VARCHAR(20) DEFAULT NULL AFTER id,
  ADD UNIQUE KEY uq_users_member_id (member_id);

-- Isi ID anggota untuk akun anggota lama yang belum memilikinya.
UPDATE users
SET member_id = CONCAT('AGT-', LPAD(id, 6, '0'))
WHERE role = 'user' AND member_id IS NULL;
