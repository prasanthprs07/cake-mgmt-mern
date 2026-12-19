const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const { getDashboard } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/', asyncRoute(getDashboard));

module.exports = router;
