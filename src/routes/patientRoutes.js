const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} = require('../controllers/patientController');

const router = express.Router();

router.use(protect);

router.route('/').post(createPatient).get(getPatients);

router
  .route('/:id')
  .get(getPatientById)
  .patch(updatePatient)
  .delete(deletePatient);

module.exports = router;
