USE defaultdb;

-- Simpan alamat pengiriman di setiap pesanan.
-- ON DELETE SET NULL: kalau alamat dihapus user, riwayat pesanan tetap ada.
ALTER TABLE orders
    ADD COLUMN addressId INT NULL AFTER userId,
    ADD CONSTRAINT fk_orders_addresses
        FOREIGN KEY (addressId)
        REFERENCES addresses(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL;
