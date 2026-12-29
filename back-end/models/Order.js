const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    carId: { type: String, required: true },
    carName: { type: String, required: true },
    brand: { type: String, required: true },
    model: { type: String, default: '' },
    year: { type: Number },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, default: 1, min: 1 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: 'guest', index: true },
    customerEmail: { type: String, default: '', lowercase: true, trim: true },
    customerName: { type: String, required: true },
    items: { type: [orderItemSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'completed', 'cancelled'],
      default: 'pending',
      index: true
    }
  },
  { timestamps: true }
);

// Keep `total` alias in JSON responses for storefront backwards compatibility
orderSchema.virtual('total').get(function () {
  return this.totalAmount;
});
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Order', orderSchema);
