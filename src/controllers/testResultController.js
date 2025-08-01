const asyncHandler = require('express-async-handler');
const AppError = require('../utils/AppError');
const TestResult = require('../models/TestResult');
const Patient = require('../models/Patient');
const Test = require('../models/Test');
const logActivity = require('../utils/logger');

// Create new test result
const createTestResult = asyncHandler(async (req, res) => {
  const { patient, test, measuredValue, notes } = req.body;

  const existingPatient = await Patient.findById(patient);
  const existingTest = await Test.findById(test);

  if (!existingPatient) throw new AppError('Patient not found', 404);
  if (!existingTest) throw new AppError('Test not found', 404);

  const testResult = await TestResult.create({
    patient,
    test,
    measuredValue,
    notes,
    recordedBy: req.user._id,
  });

  if (!testResult) throw new AppError('Invalid data', 400);

  logActivity(req.user._id, 'TEST_RESULT_RECORDED', { testResult });

  res.status(201).json({
    status: 'success',
    data: testResult,
  });
});

// Get all test results with filters and pagination
const getTestResults = asyncHandler(async (req, res) => {
  const { testType, patientId, startDate, endDate } = req.query;

  const pageSize = parseInt(req.query.limit, 10) || 10;
  const page = parseInt(req.query.page, 10) || 1;

  const filter = {};

  if (testType) {
    const test = await Test.findOne({
      testType: { $regex: testType, $options: 'i' },
    });
    if (test) {
      filter.test = test._id;
    }
  }

  if (patientId) {
    filter.patientId = patientId;
  }

  if (startDate || endDate) {
    filter.testDate = {};
    if (startDate) {
      filter.testDate.$gte = new Date(startDate);
    }
    if (endDate) {
      filter.testDate.$lte = new Date(endDate);
    }
  }

  const count = await TestResult.countDocuments(filter);

  const testResults = await TestResult.find(filter)
    .populate('patient', 'name age gender')
    .populate('test', 'testName testType unit referenceRange')
    .populate('recordedBy', 'name')
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.status(200).json({
    status: 'success',
    results: testResults.length,
    data: testResults,
    page,
    pages: Math.ceil(count / pageSize),
    total: count,
  });
});

// Get single test result
const getTestResultById = asyncHandler(async (req, res) => {
  const testResult = await TestResult.findById(req.params.id)
    .populate('patient', 'name age gender')
    .populate('test', 'testName testType unit referenceRange')
    .populate('recordedBy', 'name');

  if (!testResult) throw new AppError('No results found with this ID', 404);

  res.status(200).json({ status: 'success', data: testResult });
});

// Update test result
const updateTestResult = asyncHandler(async (req, res) => {
  const { measuredValue, status, notes } = req.body;

  const testResult = await TestResult.findById(req.params.id);
  if (!testResult) throw new AppError('No results found with this ID', 404);

  testResult.measuredValue = measuredValue ?? testResult.measuredValue;
  testResult.status = status ?? testResult.status;
  testResult.notes = notes ?? testResult.notes;

  const updatedTestResult = await testResult.save();

  logActivity(req.user._id, 'TEST_RESULT_UPDATED', { testResult });

  res.status(200).json({ status: 'success', data: updatedTestResult });
});

// Delete test result
const deleteTestResult = asyncHandler(async (req, res) => {
  const testResult = await TestResult.findById(req.params.id);
  if (!testResult) throw new AppError('No results found with this ID', 404);

  await testResult.deleteOne();

  logActivity(req.user._id, 'TEST_RESULT_DELETED');

  res.status(200).json({
    status: 'success',
    message: 'Test result successfully deleted',
  });
});

// Get all test results for a specific patient
const getPatientTestResults = asyncHandler(async (req, res) => {
  const patientTestResults = await TestResult.find({
    patient: req.params.patientId,
  })
    .populate('patient', 'name age gender')
    .populate('test', 'testName testType unit referenceRange')
    .populate('recordedBy', 'name');

  if (!patientTestResults || patientTestResults.length === 0) {
    throw new AppError('No test results found for this patient', 404);
  }

  res.status(200).json({
    status: 'success',
    results: patientTestResults.length,
    data: patientTestResults,
  });
});

module.exports = {
  createTestResult,
  getTestResults,
  getTestResultById,
  updateTestResult,
  deleteTestResult,
  getPatientTestResults,
};
