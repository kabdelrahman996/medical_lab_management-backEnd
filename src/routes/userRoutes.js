const express = require('express');
const { protect, authorize } = require('../middleware/authMiddleware');

const {
  registerUser,
  authUser,
  getMe,
  updateMe,
  updateMyPassword,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');

const router = express.Router();

router.post('/login', authUser);

router.get('/getMe', protect, getMe);
router.patch('/updateMe', protect, updateMe);
router.patch('/updateMyPassword', protect, updateMyPassword);

router
  .route('/')
  .post(protect, authorize('Admin'), registerUser)
  .get(protect, authorize('Admin'), getUsers);

router
  .route('/:id')
  .get(protect, authorize('Admin'), getUserById)
  .patch(protect, authorize('Admin'), updateUser)
  .delete(protect, authorize('Admin'), deleteUser);

module.exports = router;
