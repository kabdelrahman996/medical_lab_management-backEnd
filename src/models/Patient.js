const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  age: {
    type: Number,
    required: true,
    min: 0,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female'],
    required: true,
  },
  doctorName: {
    type: String,
    trim: true,
  },
  phoneNumber: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  medicalHistory: {
    type: String,
    trim: true,
    default: 'No significant medical history recorded.',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

patientSchema.index({ name: 1 });
patientSchema.index({ phoneNumber: 1 });

const Patient = mongoose.model('Patient', patientSchema);
module.exports = Patient;
