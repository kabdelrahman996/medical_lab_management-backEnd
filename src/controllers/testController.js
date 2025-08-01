const asyncHandler = require('express-async-handler');
const Test = require('../models/Test');
const logActivity = require('../utils/logger');
const AppError = require('../utils/AppError');

// Create new test (Only for Admin)
const createTest = asyncHandler(async (req, res) => {
  const { testName, testType, referenceRange, unit, description } = req.body;

  const testExist = await Test.findOne({ testName });

  if (testExist) {
    throw new AppError('A test with this name already exists.', 409);
  }

  logActivity(req.user._id, 'TEST_CREATED', { testName });

  const test = await Test.create({
    testName,
    testType,
    referenceRange,
    unit,
    description,
  });

  res.status(201).json({
    status: 'success',
    message: 'Test created successfully.',
    data: test,
  });
});

// Get all tests with pagination and optional keyword search
const getTests = asyncHandler(async (req, res) => {
  const pageSize = parseInt(req.query.limit, 10) || 10;
  const page = parseInt(req.query.page, 10) || 1;

  const keyword = req.query.keyword
    ? {
        $or: [
          {
            testName: {
              $regex: req.query.keyword,
              $options: 'i',
            },
          },
          {
            testType: {
              $regex: req.query.keyword,
              $options: 'i',
            },
          },
        ],
      }
    : {};

  const count = await Test.countDocuments(keyword);

  const tests = await Test.find(keyword)
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.status(200).json({
    status: 'success',
    results: tests.length,
    data: tests,
    page,
    pages: Math.ceil(count / pageSize),
    total: count,
  });
});

// Get test by ID
const getTestById = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id);

  if (!test) {
    throw new AppError('No test found with this ID.', 404);
  }

  res.status(200).json({
    status: 'success',
    data: test,
  });
});

// Update test (Only for Admin)
const updateTest = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id);

  if (!test) {
    throw new AppError('No test found with this ID.', 404);
  }

  // Update only provided fields
  Object.keys(req.body).forEach((key) => {
    test[key] = req.body[key];
  });

  const updatedTest = await test.save();

  logActivity(req.user._id, 'TEST_UPDATED', { testName: test.testName });

  res.status(200).json({
    status: 'success',
    message: 'Test updated successfully.',
    data: updatedTest,
  });
});

// Delete test (Only for Admin)
const deleteTest = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id);

  if (!test) {
    throw new AppError('No test found with this ID.', 404);
  }

  await test.deleteOne();

  logActivity(req.user._id, 'TEST_DELETED', { testName: test.testName });

  res.status(200).json({
    status: 'success',
    message: 'Test deleted successfully.',
  });
});

module.exports = {
  createTest,
  getTests,
  getTestById,
  updateTest,
  deleteTest,
};
