const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  mode: {
    type: String,
    enum: ['cash', 'card', 'online', 'wallet'],  // extend as needed
    required: true,
  },
  amount: { type: Number, required: true },
  paidAt: { type: Date, default: Date.now },
  transactionId: String, // for online payments
});

const invoiceSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  customerName: String,
  totalAmount: { type: Number, required: true },
  discount: { type: Number, default: 0 }, // flat or percentage applied
  payments: [paymentSchema],
  status: {
    type: String,
    enum: ['pending', 'paid', 'partially_paid', 'cancelled'],
    default: 'pending',
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Invoice', invoiceSchema);
