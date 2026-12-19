const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const { getReports, createBackup } = require('../controllers/reportController');

const router = express.Router();

router.get('/', asyncRoute(getReports));
router.get('/backup', asyncRoute(createBackup));

module.exports = router;
