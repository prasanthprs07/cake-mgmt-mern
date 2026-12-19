const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const { listExpenses, createExpense, deleteExpense } = require('../controllers/expenseController');

const router = express.Router();

router.get('/', asyncRoute(listExpenses));
router.post('/', asyncRoute(createExpense));
router.delete('/:id', asyncRoute(deleteExpense));

module.exports = router;
