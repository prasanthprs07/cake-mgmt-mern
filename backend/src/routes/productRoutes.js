const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const {
  listProducts, createProduct, updateProduct, deleteProduct, adjustStock
} = require('../controllers/productController');

const router = express.Router();

router.get('/', asyncRoute(listProducts));
router.post('/', asyncRoute(createProduct));
router.patch('/:id/stock', asyncRoute(adjustStock));
router.patch('/:id', asyncRoute(updateProduct));
router.delete('/:id', asyncRoute(deleteProduct));

module.exports = router;
