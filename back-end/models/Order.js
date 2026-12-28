const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: 'guest' },
    customerName: { type: String, required: true },
    items: [
      {
        id: String,
        brand: String,
        model: String,
        year: Number,
        price: Number
      }
    ],
    total: { type: Number, required: true },
    paymentMethod: { type: String, required: true },
    status: { type: String, default: 'Confirmed' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
