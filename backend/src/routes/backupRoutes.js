const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const { createBackup } = require('../controllers/reportController');

const router = express.Router();

router.get('/', asyncRoute(createBackup));

module.exports = router;
