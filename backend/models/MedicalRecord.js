const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true,
    trim: true,
  },
  symptoms: {
    type: String,
    required: true,
    trim: true,
  },
  causes: {
    type: String,
    trim: true,
    default: '',
  },
  disease: {
    type: String,
    required: true,
    trim: true,
  },
  medicine: {
    type: String,
    required: true,
    trim: true,
  },
}, { timestamps: true });

// Text index for full-text symptom search
medicalRecordSchema.index({ symptoms: 'text', disease: 'text' });

module.exports = mongoose.model('MedicalRecord', medicalRecordSchema);
