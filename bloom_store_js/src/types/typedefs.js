// JavaScript tidak punya interface, jadi bentuk data didokumentasikan lewat JSDoc.
// VS Code memakainya untuk autocomplete: /** @type {import('./typedefs').Product} */

/**
 * @typedef {Object} Category
 * @property {number} id
 * @property {string} name
 * @property {string|null} description
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Product
 * @property {number} id
 * @property {string} name
 * @property {string|null} description
 * @property {number} price
 * @property {number} stock
 * @property {number} categoryId
 * @property {string|null} imageUrl
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {string} password  Hash bcrypt, jangan dikirim ke client
 * @property {string|null} phone
 * @property {'customer'|'admin'} role
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Address
 * @property {number} id
 * @property {number} userId
 * @property {string} recipientName
 * @property {string} phone
 * @property {string} province
 * @property {string} city
 * @property {string|null} district
 * @property {string|null} postalCode
 * @property {string} fullAddress
 * @property {number} isDefault  0 atau 1
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Occasion
 * @property {number} id
 * @property {string} name
 * @property {string|null} description
 * @property {string|null} imageUrl
 * @property {number} isActive  0 atau 1
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} ProductOccasion
 * @property {number} id
 * @property {number} productId
 * @property {number} occasionId
 */

/**
 * @typedef {Object} Cart
 * @property {number} id
 * @property {number} userId
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} CartItem
 * @property {number} id
 * @property {number} cartId
 * @property {number} productId
 * @property {number} quantity
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Order
 * @property {number} id
 * @property {number} userId
 * @property {number|null} addressId
 * @property {string} orderCode
 * @property {number} totalAmount
 * @property {'pending'|'confirmed'|'processing'|'shipped'|'delivered'|'cancelled'} status
 * @property {string|null} notes
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} OrderItem
 * @property {number} id
 * @property {number} orderId
 * @property {number} productId
 * @property {string} productName
 * @property {number} quantity
 * @property {number} price
 * @property {number} subtotal
 * @property {Date} createdAt
 */

/**
 * @typedef {Object} Payment
 * @property {number} id
 * @property {number} orderId
 * @property {'bank_transfer'|'e_wallet'} paymentMethod
 * @property {number} amount
 * @property {'pending'|'paid'|'failed'|'refunded'} status
 * @property {string|null} transactionReference
 * @property {Date|null} paidAt
 * @property {Date} createdAt
 * @property {Date} updatedAt
 */

/**
 * @typedef {Object} Wishlist
 * @property {number} id
 * @property {number} userId
 * @property {number} productId
 * @property {Date} createdAt
 */

module.exports = {};
