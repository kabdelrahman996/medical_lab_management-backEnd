const asyncHandler = require('express-async-handler');
const Patient = require('../models/Patient');
const TestResult = require('../models/TestResult');
const User = require('../models/User');

// Get dashboard statistics
const getDashboardStats = asyncHandler(async (req, res) => {
  const patientCount = await Patient.countDocuments();
  const testResultCount = await TestResult.countDocuments();
  const userCount = await User.countDocuments();

  // Daily test count (for today)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const dailyTestCount = await TestResult.countDocuments({
    testDate: {
      $gt: today,
      $ls: tomorrow,
    },
  });

  // Test results by status
  const testResultsByStatus = await TestResult.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  res.json({
    patientCount,
    testResultCount,
    userCount,
    dailyTestCount,
    testResultsByStatus,
  });
});

module.exports = { getDashboardStats };
