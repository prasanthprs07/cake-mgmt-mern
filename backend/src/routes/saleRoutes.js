const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const { listSales, createSale, updateSale } = require('../controllers/saleController');

const router = express.Router();

router.get('/', asyncRoute(listSales));
router.post('/', asyncRoute(createSale));
router.patch('/:id', asyncRoute(updateSale));

module.exports = router;
