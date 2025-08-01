// src/controllers/userController.js
const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const logActivity = require('../utils/logger');
const AppError = require('../utils/AppError');

// Register new user
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, role, password } = req.body;

  const userExist = await User.findOne({ email });
  if (userExist) {
    throw new AppError('A user with this email already exists.', 409);
  }

  const user = await User.create({ name, email, role, password });
  await logActivity(user._id, 'USER_REGISTERED', { email });

  res.status(201).json({
    status: 'success',
    message: 'User created successfully.',
    token: generateToken(user._id),
    data: { name, email, role },
  });
});

// Authenticate user
const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const safeUser = user.toObject();
  delete safeUser.password;

  await logActivity(safeUser._id, 'USER_LOGIN', { email });

  res.status(200).json({
    status: 'success',
    data: safeUser,
    token: generateToken(user._id),
  });
});

// Get user profile
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError('No users found with this ID', 404);
  }

  res.status(200).json({
    status: 'success',
    data: user,
  });
});

// Update user profile
const updateMe = asyncHandler(async (req, res) => {
  const { name, email } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, email },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw new AppError('No user found with this ID', 404);
  }

  await logActivity(user._id, 'USER_PROFILE_UPDATED', { name, email });

  res.status(200).json({
    status: 'success',
    data: user,
  });
});

// Update My password
const updateMyPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new AppError('Please provide both current and new passwords', 400);
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new AppError('No user found with this ID', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Incorrect current password', 401);
  }

  user.password = newPassword;
  await user.save();

  await logActivity(user._id, 'USER_PASSWORD_UPDATED');

  res.status(200).json({
    status: 'success',
    message: 'Password updated successfully',
  });
});

// Get all users (Only for Admin)
const getUsers = asyncHandler(async (req, res) => {
  const pageSize = parseInt(req.query.limit, 10) || 10;
  const page = parseInt(req.query.page, 10) || 1;

  const count = await User.countDocuments();
  const users = await User.find()
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: users,
    page,
    pages: Math.ceil(count / pageSize),
    total: count,
  });
});

// Get user by ID (Only for Admin)
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('No user found with this ID.', 404);
  }

  res.status(200).json({
    status: 'success',
    data: user,
  });
});

// Update user (Only for Admin)
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('No user found with this ID.', 404);
  }

  const oldData = { name: user.name, email: user.email, role: user.role };

  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  user.role = req.body.role || user.role;

  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  await logActivity(req.user._id, 'ADMIN_UPDATED_USER', {
    updatedUserId: user._id,
    oldData,
    newData: {
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
    },
  });

  res.status(200).json({
    status: 'success',
    message: 'User updated successfully.',
    data: updatedUser,
  });
});

// Delete user (Only for Admin)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('No user found with this ID.', 404);
  }

  await user.deleteOne();
  await logActivity(req.user._id, 'ADMIN_DELETED_USER', {
    deletedUserId: user.name,
    email: user.email,
  });

  res.status(200).json({
    status: 'success',
    message: 'User deleted successfully.',
  });
});

module.exports = {
  registerUser,
  authUser,
  getMe,
  updateMe,
  updateMyPassword,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};
