/**
 * seed.js — Run with: npm run seed
 * Cleans & imports medicalrecords.csv into MongoDB
 * Also seeds default home remedies
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const MedicalRecord = require('../models/MedicalRecord');
const HomeRemedy = require('../models/HomeRemedy');

const VALID_GENDERS = ['male', 'female', 'other'];

function cleanText(str) {
  if (!str) return '';
  return str.replace(/[^\x20-\x7E]/g, '').trim().replace(/\s+/g, ' ');
}

function normalizeGender(g) {
  const lower = cleanText(g).toLowerCase();
  if (lower.startsWith('m')) return 'Male';
  if (lower.startsWith('f')) return 'Female';
  return 'Other';
}

const homeRemediesData = [
  {
    symptomKeyword: 'fever',
    remedies: [
      { name: 'Stay Hydrated', description: 'Drink water, herbal teas, and clear broths to prevent dehydration.', icon: '💧' },
      { name: 'Cool Compress', description: 'Apply a cool damp cloth to forehead and wrists to reduce temperature.', icon: '🧊' },
      { name: 'Rest', description: 'Get plenty of sleep; avoid strenuous activities while your body recovers.', icon: '😴' },
      { name: 'Tulsi Tea', description: 'Boil tulsi leaves in water and drink warm — a natural antipyretic.', icon: '🍵' },
    ],
  },
  {
    symptomKeyword: 'headache',
    remedies: [
      { name: 'Cold/Warm Compress', description: 'Cold on forehead or warm on the back of the neck works for different headache types.', icon: '🧊' },
      { name: 'Ginger Tea', description: 'Drink ginger tea to reduce inflammation and provide natural pain relief.', icon: '🫖' },
      { name: 'Hydration', description: 'Dehydration is a common trigger — drink 8–10 glasses of water daily.', icon: '💧' },
      { name: 'Dark Room Rest', description: 'Lie down in a quiet, dark room and close your eyes for 20–30 minutes.', icon: '🌑' },
    ],
  },
  {
    symptomKeyword: 'cough',
    remedies: [
      { name: 'Honey', description: 'A spoonful of raw honey coats and soothes an irritated throat naturally.', icon: '🍯' },
      { name: 'Ginger Tea', description: 'Warm ginger tea reduces inflammation and eases coughing fits.', icon: '🫖' },
      { name: 'Turmeric Milk', description: 'Golden milk (turmeric + warm milk) has powerful anti-inflammatory properties.', icon: '🥛' },
      { name: 'Steam Inhalation', description: 'Inhale steam with a few drops of eucalyptus oil to loosen mucus.', icon: '♨️' },
    ],
  },
  {
    symptomKeyword: 'nausea',
    remedies: [
      { name: 'Ginger', description: 'Chew fresh ginger or sip ginger ale to settle your stomach naturally.', icon: '🫖' },
      { name: 'Lemon Water', description: 'Sip cool lemon water — the scent and citric acid calm nausea.', icon: '🍋' },
      { name: 'Deep Breathing', description: 'Slow, deliberate belly breathing calms the vagus nerve and reduces nausea.', icon: '🧘' },
      { name: 'Peppermint', description: 'Peppermint tea or inhaling peppermint oil is a natural antiemetic.', icon: '🌿' },
    ],
  },
  {
    symptomKeyword: 'sore throat',
    remedies: [
      { name: 'Salt Water Gargle', description: 'Gargle warm salt water 3–4 times a day to kill bacteria and reduce swelling.', icon: '🧂' },
      { name: 'Honey & Lemon', description: 'Mix honey and lemon in warm water — soothing and antibacterial.', icon: '🍯' },
      { name: 'Turmeric Milk', description: 'Warm turmeric milk has antiseptic properties to fight throat infection.', icon: '🥛' },
    ],
  },
  {
    symptomKeyword: 'fatigue',
    remedies: [
      { name: 'Ashwagandha', description: 'An adaptogenic herb known to combat fatigue and boost energy.', icon: '🌿' },
      { name: 'Power Nap', description: 'A 20-minute nap restores alertness without causing grogginess.', icon: '😴' },
      { name: 'Iron-Rich Foods', description: 'Spinach, lentils, and beans replenish iron — a common cause of fatigue.', icon: '🥬' },
    ],
  },
  {
    symptomKeyword: 'joint pain',
    remedies: [
      { name: 'Turmeric Paste', description: 'Apply a turmeric-coconut oil paste to joints; curcumin reduces inflammation.', icon: '🌿' },
      { name: 'Epsom Salt Bath', description: 'Soak in a warm Epsom salt bath to ease joint soreness and stiffness.', icon: '🛁' },
      { name: 'Fish Oil', description: 'Omega-3 fatty acids in fish oil reduce joint inflammation naturally.', icon: '🐟' },
    ],
  },
  {
    symptomKeyword: 'stomach pain',
    remedies: [
      { name: 'Peppermint Tea', description: 'Relaxes stomach muscles and reduces pain and bloating.', icon: '🌿' },
      { name: 'BRAT Diet', description: 'Bananas, Rice, Applesauce, Toast — gentle on an upset stomach.', icon: '🍌' },
      { name: 'Warm Water', description: 'Sip warm water slowly to aid digestion and provide comfort.', icon: '💧' },
      { name: 'Fennel Seeds', description: 'Chewing fennel seeds relieves gas, bloating and stomach cramps.', icon: '🌱' },
    ],
  },
  {
    symptomKeyword: 'allergy',
    remedies: [
      { name: 'Saline Nasal Rinse', description: 'Flush allergens from nasal passages with a saline solution.', icon: '💧' },
      { name: 'Local Honey', description: 'Daily local honey may build tolerance to local pollen over time.', icon: '🍯' },
      { name: 'Green Tea', description: 'Contains EGCG, a natural compound with antihistamine properties.', icon: '🍵' },
    ],
  },
  {
    symptomKeyword: 'chest pain',
    remedies: [
      { name: 'Deep Breathing', description: 'If stress-related, slow deep breathing can relieve chest tightness.', icon: '🧘' },
      { name: 'Warm Compress', description: 'Applying warmth can relax chest muscles if the pain is muscular.', icon: '🔥' },
      { name: '⚠️ Seek Help', description: 'Chest pain can be serious. Consult a doctor immediately if severe.', icon: '🏥' },
    ],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing
    await MedicalRecord.deleteMany({});
    await HomeRemedy.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Parse & clean CSV
    const records = [];
    await new Promise((resolve, reject) => {
      fs.createReadStream(path.join(__dirname, 'medicalrecords.csv'))
        .pipe(csv())
        .on('data', (row) => {
          const gender = normalizeGender(row['Gender'] || row['gender'] || '');
          const symptoms = cleanText(row['Symptoms'] || row['symptoms'] || '');
          const causes = cleanText(row['Causes'] || row['causes'] || '');
          const disease = cleanText(row['Disease'] || row['disease'] || '');
          const medicine = cleanText(row['Medicine'] || row['medicine'] || '');

          if (symptoms && disease && medicine) {
            records.push({ gender, symptoms, causes, disease, medicine });
          }
        })
        .on('end', resolve)
        .on('error', reject);
    });

    await MedicalRecord.insertMany(records);
    console.log(`✅ Seeded ${records.length} medical records`);

    // Seed home remedies
    await HomeRemedy.insertMany(homeRemediesData);
    console.log(`✅ Seeded ${homeRemediesData.length} home remedy categories`);

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
