const express = require('express');
const asyncRoute = require('../utils/asyncRoute');
const authenticate = require('../middleware/authenticate');
const { signup, login, currentUser } = require('../controllers/authController');

const router = express.Router();

router.post('/signup', asyncRoute(signup));
router.post('/login', asyncRoute(login));
router.get('/me', authenticate, asyncRoute(currentUser));

module.exports = router;
