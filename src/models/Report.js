const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.ObjectId,
    ref: 'Patient',
    required: true,
  },
  testResults: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestResult',
    },
  ],
  creationDate: {
    type: Date,
    default: Date.now,
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
});

const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
