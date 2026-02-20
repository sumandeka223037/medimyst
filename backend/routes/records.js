const express = require('express');
const router = express.Router();
const MedicalRecord = require('../models/MedicalRecord');
const HomeRemedy = require('../models/HomeRemedy');

// ─── GET /api/records ─────────────────────────────────────────────────────────
// Returns all records (with optional ?gender= filter)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.gender) filter.gender = req.query.gender;
    const records = await MedicalRecord.find(filter).limit(200);
    res.json({ success: true, count: records.length, data: records });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── POST /api/records/recommend ─────────────────────────────────────────────
// Main recommendation engine — matches symptoms + gender from the DB
router.post('/recommend', async (req, res) => {
  try {
    const { symptoms, gender, age } = req.body;

    if (!symptoms || !gender) {
      return res.status(400).json({ success: false, error: 'symptoms and gender are required' });
    }

    const normalizedGender = gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();

    // Extract keywords from symptom string
    const keywords = symptoms
      .toLowerCase()
      .split(/[\s,;]+/)
      .filter((w) => w.length > 2);

    if (keywords.length === 0) {
      return res.status(400).json({ success: false, error: 'Please enter valid symptoms' });
    }

    // Build regex to match any keyword in symptoms field
    const regexPatterns = keywords.map((k) => new RegExp(k, 'i'));
    const orQuery = regexPatterns.map((r) => ({ symptoms: r }));

    const matches = await MedicalRecord.find({
      gender: normalizedGender,
      $or: orQuery,
    });

    if (matches.length === 0) {
      return res.json({ success: true, recommendations: [], message: 'No matches found' });
    }

    // Deduplicate by medicine name and score by how many keywords match
    const scored = new Map();
    for (const record of matches) {
      const key = record.medicine.toLowerCase().trim();
      if (!scored.has(key)) {
        const symLower = record.symptoms.toLowerCase();
        const matchCount = keywords.filter((k) => symLower.includes(k)).length;
        const confidence = matchCount >= 2 ? 'high' : matchCount === 1 ? 'medium' : 'low';

        scored.set(key, {
          _id: record._id,
          name: record.medicine,
          disease: record.disease,
          symptoms: record.symptoms,
          causes: record.causes,
          dosage: getDosage(record.medicine, Number(age) || 25),
          precautions: getPrecautions(record.medicine),
          genderWarning: getGenderWarning(record.medicine, normalizedGender),
          confidence,
          matchCount,
        });
      }
    }

    // Sort by match count descending, return top 5
    const recommendations = Array.from(scored.values())
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, 5);

    res.json({ success: true, recommendations });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── GET /api/records/remedies ────────────────────────────────────────────────
// Returns home remedies for given symptom keywords
router.get('/remedies', async (req, res) => {
  try {
    const { symptoms } = req.query;
    if (!symptoms) return res.json({ success: true, remedies: [] });

    const keywords = symptoms.toLowerCase().split(/[\s,;]+/).filter((w) => w.length > 2);
    const regexPatterns = keywords.map((k) => new RegExp(k, 'i'));

    const results = await HomeRemedy.find({
      symptomKeyword: { $in: regexPatterns },
    });

    const remedies = results.flatMap((r) => r.remedies);
    res.json({ success: true, remedies });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── GET /api/records/symptoms ────────────────────────────────────────────────
// Returns all unique symptom values (for autocomplete)
router.get('/symptoms', async (req, res) => {
  try {
    const symptoms = await MedicalRecord.distinct('symptoms');
    res.json({ success: true, symptoms: symptoms.sort() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── GET /api/records/diseases ────────────────────────────────────────────────
// Returns all unique disease values
router.get('/diseases', async (req, res) => {
  try {
    const diseases = await MedicalRecord.distinct('disease');
    res.json({ success: true, diseases: diseases.sort() });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDosage(medicine, age) {
  const m = medicine.toLowerCase();
  const isChild = age < 12;
  const isTeen = age >= 12 && age < 18;

  const map = {
    ibuprofen: isChild
      ? 'Children (6–12 yrs): 200mg every 6–8 hrs. Not for under 6.'
      : 'Adults: 400–600mg every 6–8 hrs. Max 2400mg/day.',
    paracetamol: isChild
      ? 'Children (6–12 yrs): 250–500mg every 4–6 hrs.'
      : 'Adults: 500–1000mg every 4–6 hrs. Max 4000mg/day.',
    acetaminophen: isChild
      ? 'Children: 10–15mg/kg every 4–6 hrs.'
      : 'Adults: 325–650mg every 4–6 hrs.',
    antihistamine: isChild ? 'Children: Consult pediatrician.' : 'Adults: Follow package instructions.',
    antacid: 'Take 1–2 tablets after meals. Do not exceed recommended dose.',
    penicillin: 'As prescribed by doctor. Complete full course.',
    antibiotic: 'Take as prescribed. Complete full course even if feeling better.',
    inhaler: 'Use as directed by healthcare provider. Rinse mouth after use.',
    'oral rehydration': 'Mix ORS packet in 1L water. Sip frequently.',
    sumatriptan: isTeen || !isChild ? 'Adults: 50–100mg at onset of migraine.' : 'Not recommended under 18.',
    amlodipine: 'Adults: 5–10mg once daily as prescribed.',
    sertraline: 'Adults: 50mg once daily. Adjust as prescribed.',
    nsaid: isChild ? 'Consult pediatrician.' : 'Adults: As prescribed with food.',
    honey: 'Take 1–2 teaspoons as needed, or mix in warm water.',
    isolation: 'Rest at home, monitor symptoms. Seek help if breathing worsens.',
  };

  for (const [key, value] of Object.entries(map)) {
    if (m.includes(key)) return value;
  }
  return 'Follow healthcare provider instructions for correct dosage.';
}

function getPrecautions(medicine) {
  const m = medicine.toLowerCase();
  const map = {
    ibuprofen: 'Take with food. Avoid with ulcers or kidney disease.',
    paracetamol: 'Do not exceed daily maximum. Avoid alcohol.',
    acetaminophen: 'Do not combine with other acetaminophen products.',
    antihistamine: 'May cause drowsiness. Avoid driving.',
    antacid: 'Take between meals. May interact with other medications.',
    antibiotic: 'Complete full course. May cause stomach upset.',
    penicillin: 'Check for allergies first. Take on an empty stomach.',
    inhaler: 'Rinse mouth after each use to prevent infections.',
    nsaid: 'Take with food. Avoid if you have kidney or stomach issues.',
    sertraline: 'Do not stop abruptly. Monitor mood changes closely.',
    amlodipine: 'Monitor blood pressure regularly. Avoid grapefruit juice.',
    honey: 'Not for infants under 1 year due to botulism risk.',
  };

  for (const [key, value] of Object.entries(map)) {
    if (m.includes(key)) return value;
  }
  return 'Consult a healthcare provider before use.';
}

function getGenderWarning(medicine, gender) {
  if (gender === 'Female') {
    const m = medicine.toLowerCase();
    if (m.includes('ibuprofen') || m.includes('nsaid')) {
      return 'Pregnant or nursing women should consult a doctor before use.';
    }
    if (m.includes('antibiotic') || m.includes('penicillin')) {
      return 'Inform your doctor if pregnant, planning pregnancy, or breastfeeding.';
    }
    if (m.includes('sumatriptan')) {
      return 'Discuss with your doctor if pregnant or trying to conceive.';
    }
  }
  return null;
}

module.exports = router;
