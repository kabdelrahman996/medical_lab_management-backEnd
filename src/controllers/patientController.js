const asyncHandler = require('express-async-handler');
const Patient = require('../models/Patient');
const logActivity = require('../utils/logger');
const AppError = require('../utils/AppError');

// Create new patient
const createPatient = asyncHandler(async (req, res) => {
  const { name, age, gender, phoneNumber, address, medicalHistory } = req.body;

  const patient = await Patient.create({
    name,
    age,
    gender,
    phoneNumber,
    address,
    medicalHistory,
  });

  logActivity(req.user._id, 'PATIENT_CREATED', {
    name,
    age,
    phoneNumber,
    address,
  });

  res.status(201).json({
    status: 'success',
    message: 'Patient created successfully.',
    data: patient,
  });
});

// Get all patients (with optional search by name)
const getPatients = asyncHandler(async (req, res) => {
  const pageSize = parseInt(req.query.limit, 10) || 10;
  const page = parseInt(req.query.page, 10) || 1;

  const keyword = req.query.name
    ? {
        name: {
          $regex: req.query.name,
          $options: 'i', // Case-insensitive
        },
      }
    : {};

  const count = await Patient.countDocuments(keyword);

  const patients = await Patient.find(keyword)
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.status(200).json({
    status: 'success',
    results: patients.length,
    data: patients,
    pages: Math.ceil(count / pageSize),
    page,
    total: count,
  });
});

// Get patient by ID
const getPatientById = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    throw new AppError('No patient found with this ID.', 404);
  }

  res.status(200).json({
    status: 'success',
    data: patient,
  });
});

// Update patient
const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    throw new AppError('No patient found with this ID.', 404);
  }

  // Update only provided fields
  Object.keys(req.body).forEach((key) => {
    patient[key] = req.body[key];
  });

  const updatedPatient = await patient.save();

  logActivity(req.user._id, 'PATIENT_UPPDATED', updatedPatient);

  res.status(200).json({
    status: 'success',
    message: 'Patient updated successfully.',
    data: updatedPatient,
  });
});

// Delete patient
const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    throw new AppError('No patient found with this ID.', 404);
  }

  logActivity(req.user._id, 'PATIENT_DELETED', {
    deleted_patient: patient.name,
  });

  await patient.deleteOne();

  res.status(200).json({
    status: 'success',
    message: 'Patient deleted successfully.',
  });
});

module.exports = {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
};
