const express = require('express');
const { generatePatientReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/patient/:patientId').get(protect, generatePatientReport);

module.exports = router;
