// src/routes/dashboardRoutes.js
const express = require('express');
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/stats').get(protect, authorize(['Admin']), getDashboardStats);
module.exports = router;
