const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['Cake', 'Brownie', 'Other'], default: 'Cake' },
  sellingPrice: { type: Number, required: true, min: 0 },
  productionCost: { type: Number, required: true, min: 0 },
  quantity: { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 5, min: 0 },
  available: { type: Boolean, default: true },
  expiresAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
