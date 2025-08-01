const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../src/models/User');
const Patient = require('../src/models/Patient');
const Test = require('../src/models/Test');

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const importData = async () => {
  try {
    await User.deleteMany();
    await Patient.deleteMany();
    await Test.deleteMany();
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'password123', // This will be hashed by the pre-save hook
      role: 'Admin',
    });
    const technicianUser = await User.create({
      name: 'Technician User',
      email: 'tech@example.com',
      password: 'password123',
      role: 'Technician',
    });
    const doctorUser = await User.create({
      name: 'Doctor User',
      email: 'doctor@example.com',
      password: 'password123',
      role: 'Doctor',
    });
    const patient1 = await Patient.create({
      name: 'John Doe',
      age: 45,
      gender: 'Male',
      phoneNumber: '+15551234567',
      address: '123 Main St, Anytown, USA',
      medicalHistory: 'No significant history.',
    });
    const patient2 = await Patient.create({
      name: 'Jane Smith',
      age: 30,
      gender: 'Female',
      phoneNumber: '+15557654321',
      address: '456 Oak Ave, Otherville, USA',
      medicalHistory: 'Seasonal allergies.',
    });
    const glucoseTest = await Test.create({
      testName: 'Glucose',
      testType: 'Blood Test',
      referenceRange: '70-100', // mg/dL
      unit: 'mg/dL',
      description: 'Measures blood sugar levels.',
    });
    const hemoglobinTest = await Test.create({
      testName: 'Hemoglobin',
      testType: 'Blood Test',
      referenceRange: '12-16', // g/dL for females, 14-18 g/dL for males
      unit: 'g/dL',
      description: 'Measures the amount of hemoglobin in your blood.',
    });
    const cholesterolTest = await Test.create({
      testName: 'Cholesterol',
      testType: 'Blood Test',
      referenceRange: '<200', // mg/dL
      unit: 'mg/dL',
      description: 'Measures cholesterol levels.',
    });
    const urineAnalysisTest = await Test.create({
      testName: 'Urine Analysis',
      testType: 'Urine Test',
      referenceRange: 'Negative',
      unit: 'N/A',
      description: 'General examination of urine.',
    });
    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};
const destroyData = async () => {
  try {
    await User.deleteMany();
    await Patient.deleteMany();
    await Test.deleteMany();
    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

const run = async () => {
  await connectDB();

  if (process.argv[2] === '-d') {
    await destroyData();
  } else {
    await importData();
  }
};

run();
