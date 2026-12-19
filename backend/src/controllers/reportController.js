const { Product, Customer, Sale, Expense } = require('../models');
const { dateRange } = require('../utils/validation');

async function getReports(req, res) {
  const range = dateRange(req.query.from, req.query.to);
  const saleFilter = range ? { soldAt: range, orderStatus: { $ne: 'Cancelled' } } : { orderStatus: { $ne: 'Cancelled' } };
  const expenseFilter = range ? { spentAt: range } : {};
  const [sales, expenses, products, customers] = await Promise.all([
    Sale.find(saleFilter).populate('customer', 'name').sort({ soldAt: -1 }),
    Expense.find(expenseFilter).sort({ spentAt: -1 }),
    Product.find().sort({ name: 1 }),
    Customer.find().sort({ name: 1 })
  ]);
  const revenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const costOfGoods = sales.reduce((sum, sale) => sum + sale.items.reduce((total, item) => total + item.unitCost * item.quantity, 0), 0);
  const expenseTotal = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  return res.json({
    sales,
    expenses,
    products,
    customers,
    totals: {
      revenue,
      costOfGoods,
      expenses: expenseTotal,
      grossProfit: revenue - costOfGoods,
      netProfit: revenue - costOfGoods - expenseTotal
    }
  });
}

async function createBackup(req, res) {
  const [products, customers, sales, expenses] = await Promise.all([
    Product.find(), Customer.find(), Sale.find(), Expense.find()
  ]);
  res.setHeader('Content-Disposition', `attachment; filename="crumb-ledger-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  return res.json({ exportedAt: new Date().toISOString(), products, customers, sales, expenses });
}

module.exports = { getReports, createBackup };
