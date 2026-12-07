USE defaultdb;

-- Daftar dulu lewat POST /api/auth/register, lalu jadikan admin (ganti emailnya).
-- Setelah itu user harus login ulang supaya token barunya berisi role admin.
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
