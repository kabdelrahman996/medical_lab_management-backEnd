const express = require('express');
const {
  createTestResult,
  getTestResults,
  getTestResultById,
  updateTestResult,
  deleteTestResult,
  getPatientTestResults,
} = require('../controllers/testResultController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/').get(getTestResults).post(createTestResult);
router
  .route('/:id')
  .get(getTestResultById)
  .patch(updateTestResult)
  .delete(authorize('Doctor'), deleteTestResult);

router.route('/patient/:patientId').get(getPatientTestResults);

module.exports = router;
