const { Product, Sale } = require('../models');
const { validId, number, wholeNumber, escapeRegex, isAllowed } = require('../utils/validation');

async function listProducts(req, res) {
  const filter = {};
  if (req.query.search) filter.name = { $regex: escapeRegex(req.query.search), $options: 'i' };
  if (req.query.category && isAllowed(req.query.category, ['Cake', 'Brownie', 'Other'])) filter.category = req.query.category;
  return res.json(await Product.find(filter).sort({ name: 1 }));
}

async function createProduct(req, res) {
  const body = req.body;
  const product = await Product.create({
    name: String(body.name || '').trim(), category: body.category,
    sellingPrice: number(body.sellingPrice, 'Selling price'),
    productionCost: number(body.productionCost, 'Production cost'),
    quantity: wholeNumber(body.quantity ?? 0, 'Quantity'),
    lowStockThreshold: wholeNumber(body.lowStockThreshold ?? 5, 'Low-stock threshold'),
    available: body.available !== false, expiresAt: body.expiresAt || null
  });
  return res.status(201).json(product);
}

async function updateProduct(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid product ID.' });
  const fields = ['name', 'category', 'sellingPrice', 'productionCost', 'quantity', 'lowStockThreshold', 'available', 'expiresAt'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => fields.includes(key)));
  for (const key of ['sellingPrice', 'productionCost']) if (key in updates) updates[key] = number(updates[key], key);
  for (const key of ['quantity', 'lowStockThreshold']) if (key in updates) updates[key] = wholeNumber(updates[key], key);
  const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  return res.json(product);
}

async function deleteProduct(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid product ID.' });
  if (await Sale.exists({ 'items.product': req.params.id })) {
    return res.status(409).json({ message: 'This product has sales history. Mark it unavailable instead.' });
  }
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  return res.json({ message: 'Product deleted.' });
}

async function adjustStock(req, res) {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid product ID.' });
  const adjustment = Number(req.body.adjustment);
  if (!Number.isInteger(adjustment) || adjustment === 0) {
    return res.status(400).json({ message: 'Adjustment must be a non-zero whole number.' });
  }
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, quantity: { $gte: Math.max(0, -adjustment) } },
    { $inc: { quantity: adjustment } },
    { new: true }
  );
  if (!product) return res.status(400).json({ message: 'Product not found or adjustment would make stock negative.' });
  return res.json(product);
}

module.exports = { listProducts, createProduct, updateProduct, deleteProduct, adjustStock };
