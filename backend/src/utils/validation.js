const mongoose = require('mongoose');

const validId = (id) => mongoose.isValidObjectId(id);
const number = (value, label, min = 0) => {
  const result = Number(value);
  if (!Number.isFinite(result) || result < min) {
    const requirement = min === 0 ? 'a non-negative' : `at least ${min}`;
    throw Object.assign(new Error(`${label} must be ${requirement} number.`), { status: 400 });
  }
  return result;
};
const wholeNumber = (value, label, min = 0) => {
  const result = number(value, label, min);
  if (!Number.isInteger(result)) throw Object.assign(new Error(`${label} must be a whole number.`), { status: 400 });
  return result;
};
const escapeRegex = (value) => String(value).slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const dateRange = (from, to) => {
  const range = {};
  if (from && Number.isNaN(Date.parse(from))) throw Object.assign(new Error('Start date is invalid.'), { status: 400 });
  if (to && Number.isNaN(Date.parse(to))) throw Object.assign(new Error('End date is invalid.'), { status: 400 });
  if (from && to && Date.parse(from) > Date.parse(to)) {
    throw Object.assign(new Error('Start date must be on or before the end date.'), { status: 400 });
  }
  if (from) range.$gte = new Date(from);
  if (to) {
    const end = new Date(to);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return Object.keys(range).length ? range : null;
};
const isAllowed = (value, allowed) => allowed.includes(value);

module.exports = { validId, number, wholeNumber, escapeRegex, dateRange, isAllowed };
