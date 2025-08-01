const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');

const {
  createTest,
  getTests,
  getTestById,
  updateTest,
  deleteTest,
} = require('../controllers/testController');

const router = express.Router();

router.use(protect);

router.route('/').post(authorize('Doctor', 'Admin'), createTest).get(getTests);
router
  .route('/:id')
  .get(getTestById)
  .patch(authorize('Doctor', 'Admin'), updateTest)
  .delete(authorize('Doctor', 'Admin'), deleteTest);

module.exports = router;
