const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const authenticate = require('./middleware/authenticate');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const productRoutes = require('./routes/productRoutes');
const customerRoutes = require('./routes/customerRoutes');
const saleRoutes = require('./routes/saleRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
const trustedProxies = process.env.TRUST_PROXY || 'loopback';
app.set(
  'trust proxy',
  /^\d+$/.test(trustedProxies)
    ? Number(trustedProxies)
    : trustedProxies.split(',').map((proxy) => proxy.trim())
);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/build')));
}
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 }), authRoutes);
app.use('/api', authenticate);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/backup', require('./routes/backupRoutes'));
app.get('*', (req, res, next) => {
  if (process.env.NODE_ENV !== 'production' || req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(__dirname, '../../frontend/build/index.html'));
});
app.use((req, res) => res.status(404).json({ message: 'The requested API route was not found.' }));
app.use(errorHandler);

module.exports = app;
