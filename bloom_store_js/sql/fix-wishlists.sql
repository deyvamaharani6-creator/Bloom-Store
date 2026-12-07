USE defaultdb;

-- wishlists sebelumnya pakai snake_case (user_id, product_id, created_at),
-- sedangkan semua tabel lain camelCase. Samakan supaya konsisten dengan kode.
-- Aman di-DROP kalau tabel masih kosong.
DROP TABLE IF EXISTS wishlists;

CREATE TABLE wishlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    productId INT NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_wishlists_users
        FOREIGN KEY (userId)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_wishlists_products
        FOREIGN KEY (productId)
        REFERENCES products(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    UNIQUE KEY unique_user_product (userId, productId)
);
