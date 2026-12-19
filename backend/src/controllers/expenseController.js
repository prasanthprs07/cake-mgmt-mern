const { Expense } = require('../models');
const { validId, number, dateRange } = require('../utils/validation');

async function listExpenses(req, res) {
  const filter = {};
  const range = dateRange(req.query.from, req.query.to);
  if (range) filter.spentAt = range;
  return res.json(await Expense.find(filter).sort({ spentAt: -1 }).limit(500));
}

async function createExpense(req, res) {
  const expense = await Expense.create({
    title: String(req.body.title || '').trim(),
    category: req.body.category,
    amount: number(req.body.amount, 'Amount'),
    notes: req.body.notes || '',
    spentAt: req.body.spentAt || new Date()
  });
  return res.status(201).json(expense);
}

async function deleteExpense(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid expense ID.' });
  if (!await Expense.findByIdAndDelete(req.params.id)) return res.status(404).json({ message: 'Expense not found.' });
  return res.json({ message: 'Expense deleted.' });
}

module.exports = { listExpenses, createExpense, deleteExpense };
