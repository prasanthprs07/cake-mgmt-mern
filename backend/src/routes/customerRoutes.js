const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const { listCustomers, createCustomer, updateCustomer } = require('../controllers/customerController');

const router = express.Router();

router.get('/', asyncRoute(listCustomers));
router.post('/', asyncRoute(createCustomer));
router.patch('/:id', asyncRoute(updateCustomer));

module.exports = router;
