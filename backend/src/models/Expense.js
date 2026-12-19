const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, enum: ['Raw materials', 'Chocolate', 'Butter', 'Flour', 'Sugar', 'Packaging', 'Transportation', 'Other'], default: 'Other' },
  amount: { type: Number, required: true, min: 0 },
  notes: { type: String, trim: true, default: '' },
  spentAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
