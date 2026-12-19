const { Product, Customer, Sale, Expense } = require('../models');

async function getDashboard(req, res) {
  const now = new Date();
  const dayStart = new Date(now); dayStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [sales, expenses, products, customers, recentSales, monthlySales] = await Promise.all([
    Sale.find({ soldAt: { $gte: monthStart }, orderStatus: { $ne: 'Cancelled' } }),
    Expense.find({ spentAt: { $gte: monthStart } }),
    Product.find(),
    Customer.countDocuments(),
    Sale.find().sort({ soldAt: -1 }).limit(6).populate('customer', 'name'),
    Sale.find({ soldAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) }, orderStatus: { $ne: 'Cancelled' } })
  ]);
  const daySales = sales.filter((sale) => sale.soldAt >= dayStart);
  const monthIncome = sales.reduce((sum, sale) => sum + sale.paidAmount, 0);
  const monthRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
  const costOfGoods = sales.reduce((sum, sale) => sum + sale.items.reduce((lineSum, item) => lineSum + item.unitCost * item.quantity, 0), 0);
  const monthExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const outstanding = await Sale.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: null, balance: { $sum: { $subtract: ['$total', '$paidAmount'] } } } }
  ]);
  const chart = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const matching = monthlySales.filter((sale) => `${sale.soldAt.getFullYear()}-${sale.soldAt.getMonth()}` === key);
    return { month: date.toLocaleString('en', { month: 'short' }), sales: matching.reduce((sum, sale) => sum + sale.total, 0) };
  });
  return res.json({
    dailySales: daySales.reduce((sum, sale) => sum + sale.total, 0),
    monthlySales: sales.reduce((sum, sale) => sum + sale.total, 0),
    totalIncome: monthIncome,
    expenses: monthExpenses,
    netProfit: monthRevenue - costOfGoods - monthExpenses,
    pendingPayments: outstanding[0]?.balance || 0,
    totalCustomers: customers,
    lowStock: products.filter((product) => product.quantity <= product.lowStockThreshold),
    recentSales, chart
  });
}

module.exports = { getDashboard };
