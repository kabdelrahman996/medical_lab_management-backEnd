const mongoose = require('mongoose');

const testResultSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.ObjectId,
    ref: 'Patient',
    required: true,
  },
  test: {
    type: mongoose.Schema.ObjectId,
    ref: 'Test',
    required: true,
  },
  measuredValue: {
    type: String,
    required: true,
    trim: true,
  },
  referenceRangeAtTimeOfTest: {
    type: String,
    required: true,
    trim: true,
    // This field stores the reference range from the Test model at the time the test result was recorded.
    // This is important because reference ranges can change over time, and we need to preserve the historical context.
  },
  unitAtTimeOfTest: {
    type: String,
    required: true,
    trim: true,
    // Similar to referenceRangeAtTimeOfTest, preserves the unit at the time of recording.
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Rejected'],
    default: 'Pending',
  },
  notes: {
    type: String,
    trim: true,
  },
  resultComparison: {
    type: String,
    enum: ['Within Range', 'Out of Range - High', 'Out of Range - Low', 'N/A'],
    default: 'N/A',
  },
  testDate: {
    type: Date,
    default: Date.now,
  },
  recordedBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
});

testResultSchema.index({ patient: 1, testDate: -1 });

// pre-save hook to perform reference range comparison
testResultSchema.pre('save', async function (next) {
  if (this.isModified('measuredValue') || this.isNew) {
    const testDoc = await mongoose.model('Test').findById(this.test);
    if (testDoc) {
      this.referenceRangeAtTimeOfTest = testDoc.referenceRange;
      this.unitAtTimeOfTest = testDoc.unit;

      // Perform comparison only if measuredValue is numeric and referenceRange can be parsed
      const measured = parseFloat(this.measuredValue);
      const range = this.referenceRangeAtTimeOfTest.match(
        /(\d+\.?\d*)-(\d+\.?\d*)/,
      );
      if (!Number.isNaN(measured) && range && range.length === 3) {
        const lowerBound = parseFloat(range[1]);
        const upperBound = parseFloat(range[2]);

        if (measured >= lowerBound && measured <= upperBound) {
          this.resultComparison = 'Within Range';
        } else if (measured < lowerBound) {
          this.resultComparison = 'Out of Range - Low';
        } else if (measured > upperBound) {
          this.resultComparison = 'Out of Range - High';
        } else {
          this.resultComparison = 'N/A'; // Cannot compare or non-numeric result
        }
      } else {
        this.resultComparison = 'N/A'; // Test not found
      }
    }
  }
  next();
});

const TestResult = mongoose.model('TestResult', testResultSchema);
module.exports = TestResult;
