const asyncHandler = require('express-async-handler');
const PDFDocument = require('pdfkit');
const AppError = require('../utils/AppError');
const Patient = require('../models/Patient');
const TestResult = require('../models/TestResult');

// Generate PDF report for a patient
const generatePatientReport = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  const patient = await Patient.findById(patientId);

  if (!patient) {
    throw new AppError('Patient not found', 404);
  }

  const testResults = await TestResult.find({ patient: patientId })
    .populate('test', 'testName unit referenceRange testType')
    .populate('recordedBy', 'name');

  if (testResults.length === 0) {
    throw new AppError('No test results found for this patient', 404);
  }

  const doc = new PDFDocument();

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=report_${patient.name.replace(/\s/g, '_')}_${Date.now()}.pdf`,
  );

  doc.pipe(res);

  // --- Report Content --- //
  doc.fontSize(24).text('Medical Lab Report', { align: 'center' });
  doc.moveDown();
  doc.fontSize(16).text(`Patient Name: ${patient.name}`);
  doc.fontSize(12).text(`Age: ${patient.age}`);
  doc.fontSize(12).text(`Gender: ${patient.gender}`);
  doc.fontSize(12).text(`Phone: ${patient.phoneNumber || 'N/A'}`);
  doc.fontSize(12).text(`Address: ${patient.address || 'N/A'}`);
  doc.fontSize(12).text(`Medical History: ${patient.medicalHistory || 'N/A'}`);
  doc.moveDown();
  doc.fontSize(18).text('Test Results:', { underline: true });
  doc.moveDown();

  testResults.forEach((result, index) => {
    doc.fontSize(14).text(`${index + 1}. Test: ${result.test.testName}`);
    doc.fontSize(12).text(`Type: ${result.test.testType || 'N/A'}`);
    doc
      .fontSize(12)
      .text(`Measured Value: ${result.measuredValue} ${result.test.unit}`);
    doc
      .fontSize(12)
      .text(
        `Reference Range: ${result.test.referenceRange} ${result.test.unit}`,
      );
    doc.fontSize(12).text(`Status: ${result.status || 'N/A'}`);
    doc
      .fontSize(12)
      .text(`Date: ${result.testDate?.toLocaleDateString() || 'N/A'}`);
    doc.fontSize(12).text(`Recorded By: ${result.recordedBy?.name || 'N/A'}`);
    doc.fontSize(12).text(`Notes: ${result.notes || 'N/A'}`);
    doc.moveDown();
  });

  doc
    .fontSize(10)
    .text(
      `Report Generated on: ${new Date().toLocaleDateString()} by ${req.user.name}`,
      { align: 'right' },
    );

  doc.end();
});

module.exports = { generatePatientReport };
