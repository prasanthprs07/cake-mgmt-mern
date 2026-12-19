const { Customer, Sale } = require('../models');
const { validId, escapeRegex } = require('../utils/validation');

async function listCustomers(req, res) {
  const customers = await Customer.find(req.query.search
    ? { name: { $regex: escapeRegex(req.query.search), $options: 'i' } }
    : {}).sort({ name: 1 });
  const sales = await Sale.aggregate([
    { $match: { customer: { $in: customers.map((customer) => customer._id) }, orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: '$customer', purchases: { $sum: '$total' }, outstanding: { $sum: { $subtract: ['$total', '$paidAmount'] } }, orders: { $sum: 1 } } }
  ]);
  const stats = new Map(sales.map((row) => [String(row._id), row]));
  return res.json(customers.map((customer) => ({
    ...customer.toObject(),
    ...(stats.get(String(customer._id)) || { purchases: 0, outstanding: 0, orders: 0 })
  })));
}

async function createCustomer(req, res) {
  const customer = await Customer.create({
    name: String(req.body.name || '').trim(),
    mobile: req.body.mobile || '',
    address: req.body.address || ''
  });
  return res.status(201).json(customer);
}

async function updateCustomer(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid customer ID.' });
  const customer = await Customer.findByIdAndUpdate(req.params.id, {
    name: req.body.name, mobile: req.body.mobile, address: req.body.address
  }, { new: true, runValidators: true });
  if (!customer) return res.status(404).json({ message: 'Customer not found.' });
  return res.json(customer);
}

module.exports = { listCustomers, createCustomer, updateCustomer };
