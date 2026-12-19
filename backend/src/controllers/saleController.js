const crypto = require('crypto');
const { Customer, Product, Sale } = require('../models');
const { validId, number, dateRange, isAllowed } = require('../utils/validation');

async function listSales(req, res) {
  const filter = {};
  const range = dateRange(req.query.from, req.query.to);
  if (range) filter.soldAt = range;
  if (req.query.status && isAllowed(req.query.status, ['New', 'Preparing', 'Ready', 'Delivered', 'Cancelled'])) {
    filter.orderStatus = req.query.status;
  }
  return res.json(await Sale.find(filter).populate('customer', 'name mobile address').sort({ soldAt: -1 }).limit(500));
}

async function createSale(req, res) {
  const { customerId, items, paymentMethod = 'Cash', orderStatus = 'New' } = req.body;
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: 'Add at least one product to the order.' });
  if (!isAllowed(paymentMethod, ['Cash', 'UPI', 'Card', 'Bank transfer', 'Other'])) {
    return res.status(400).json({ message: 'Invalid payment method.' });
  }
  if (!isAllowed(orderStatus, ['New', 'Preparing', 'Ready', 'Delivered'])) {
    return res.status(400).json({ message: 'Invalid order status.' });
  }
  let customer = null;
  if (customerId) {
    if (!validId(customerId)) return res.status(400).json({ message: 'Invalid customer ID.' });
    customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: 'Customer not found.' });
  }
  const quantities = new Map();
  for (const item of items) {
    if (!validId(item.productId)) return res.status(400).json({ message: 'Invalid product in order.' });
    const quantity = number(item.quantity, 'Item quantity', 1);
    if (!Number.isInteger(quantity)) return res.status(400).json({ message: 'Item quantities must be whole numbers.' });
    quantities.set(item.productId, (quantities.get(item.productId) || 0) + quantity);
  }
  const products = await Product.find({ _id: { $in: [...quantities.keys()] }, available: true });
  if (products.length !== quantities.size) return res.status(400).json({ message: 'One or more products are unavailable.' });
  const saleItems = products.map((product) => ({
    product: product._id,
    name: product.name,
    quantity: quantities.get(String(product._id)),
    unitPrice: product.sellingPrice,
    unitCost: product.productionCost
  }));
  const subtotal = saleItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount = number(req.body.discount ?? 0, 'Discount');
  if (discount > subtotal) return res.status(400).json({ message: 'Discount cannot exceed the order subtotal.' });
  const total = subtotal - discount;
  const paidAmount = number(req.body.paidAmount ?? 0, 'Paid amount');
  if (paidAmount > total) return res.status(400).json({ message: 'Paid amount cannot exceed the order total.' });
  const decremented = [];
  try {
    for (const item of saleItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, available: true, quantity: { $gte: item.quantity } },
        { $inc: { quantity: -item.quantity } },
        { new: true }
      );
      if (!updated) throw Object.assign(new Error(`Not enough stock for ${item.name}.`), { status: 409 });
      decremented.push(item);
    }
    const invoiceNumber = `CR-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const sale = await Sale.create({
      invoiceNumber,
      customer,
      customerName: customer?.name || String(req.body.customerName || 'Walk-in customer').trim(),
      items: saleItems,
      subtotal,
      discount,
      total,
      paidAmount,
      paymentMethod,
      orderStatus,
      soldAt: req.body.soldAt || new Date()
    });
    return res.status(201).json(await sale.populate('customer', 'name mobile address'));
  } catch (error) {
    await Promise.all(decremented.map((item) => Product.updateOne({ _id: item.product }, { $inc: { quantity: item.quantity } })));
    throw error;
  }
}

async function updateSale(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid sale ID.' });
  const sale = await Sale.findById(req.params.id);
  if (!sale) return res.status(404).json({ message: 'Sale not found.' });
  if (req.body.orderStatus && isAllowed(req.body.orderStatus, ['New', 'Preparing', 'Ready', 'Delivered'])) {
    sale.orderStatus = req.body.orderStatus;
  }
  if (req.body.paidAmount !== undefined) {
    const paidAmount = number(req.body.paidAmount, 'Paid amount');
    if (paidAmount > sale.total) return res.status(400).json({ message: 'Paid amount cannot exceed the order total.' });
    sale.paidAmount = paidAmount;
  }
  return res.json(await (await sale.save()).populate('customer', 'name mobile address'));
}

module.exports = { listSales, createSale, updateSale };
