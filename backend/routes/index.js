const express = require('express');
const authRoutes = require('./auth');
const eventRoutes = require('./events');
const swapRoutes = require('./swap');

const router = express.Router();
router.use('/api', authRoutes);
router.use('/api', eventRoutes);
router.use('/api', swapRoutes);

module.exports = router;
