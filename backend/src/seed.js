require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User } = require('./models');

async function seed() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env before seeding.');
  }
  if (process.env.ADMIN_PASSWORD.length < 12) throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/crumb-ledger');
  await User.updateOne(
    { email: process.env.ADMIN_EMAIL.toLowerCase() },
    { $set: { name: process.env.ADMIN_NAME, password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12) } },
    { upsert: true }
  );
  console.log(`Owner account ready: ${process.env.ADMIN_EMAIL}`);
  await mongoose.disconnect();
}
seed().catch((error) => { console.error(error); process.exit(1); });
