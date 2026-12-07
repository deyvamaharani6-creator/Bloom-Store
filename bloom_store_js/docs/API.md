# Bloom Store API

Base URL lokal: `http://localhost:3000`
Endpoint bertanda 🔒 butuh header `Authorization: Bearer <token>` (token didapat dari login).
👑 = hanya admin.

| Method | URL | Akses | Keterangan |
|---|---|---|---|
| POST | /api/auth/register | publik | name, email, password, phone? |
| POST | /api/auth/login | publik | email, password -> token |
| GET | /api/auth/me | 🔒 | data user login |
| GET | /api/categories | publik | |
| GET | /api/categories/:id | publik | |
| POST/PUT/DELETE | /api/categories(/:id) | 👑 | |
| GET | /api/products | publik | ?categoryId ?occasionId ?search ?page ?limit |
| GET | /api/products/:id | publik | |
| POST/PUT/DELETE | /api/products(/:id) | 👑 | |
| GET | /api/products/:id/occasions | publik | |
| POST | /api/products/:id/occasions | 👑 | body: occasionId |
| DELETE | /api/products/:id/occasions/:occasionId | 👑 | |
| GET | /api/occasions, /api/occasions/:id | publik | |
| POST/PUT/DELETE | /api/occasions(/:id) | 👑 | |
| GET/POST | /api/addresses | 🔒 | alamat milik sendiri |
| GET/PUT/DELETE | /api/addresses/:id | 🔒 | |
| GET | /api/cart | 🔒 | isi keranjang + total |
| DELETE | /api/cart | 🔒 | kosongkan keranjang |
| POST | /api/cart/items | 🔒 | productId, quantity? |
| PUT | /api/cart/items/:itemId | 🔒 | quantity |
| DELETE | /api/cart/items/:itemId | 🔒 | |
| POST | /api/orders | 🔒 | checkout: addressId, notes? |
| GET | /api/orders | 🔒 | milik sendiri (admin: semua), ?status |
| GET | /api/orders/:id | 🔒 | detail + item + pembayaran |
| POST | /api/orders/:id/cancel | 🔒 | hanya status pending |
| PUT | /api/orders/:id/status | 👑 | status baru |
| POST | /api/payments | 🔒 | orderId, paymentMethod, transactionReference? |
| PUT | /api/payments/:id/status | 👑 | paid / failed / refunded |
| GET/POST | /api/wishlist | 🔒 | productId |
| DELETE | /api/wishlist/:productId | 🔒 | |

Alur status pesanan: pending -> confirmed -> processing -> shipped -> delivered.
Pesanan bisa cancelled dari pending/confirmed (stok dikembalikan).
Pembayaran `paid` otomatis mengubah pesanan pending menjadi confirmed.
