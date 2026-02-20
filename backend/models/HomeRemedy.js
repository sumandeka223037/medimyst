const mongoose = require('mongoose');

const homeRemedySchema = new mongoose.Schema({
  symptomKeyword: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  remedies: [
    {
      name: { type: String, required: true },
      description: { type: String, required: true },
      icon: { type: String, default: '🌿' },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model('HomeRemedy', homeRemedySchema);
