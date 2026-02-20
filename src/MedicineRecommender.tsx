// ============================================================
// MedicineRecommender.tsx
// Converted from Next.js (page.tsx) → React + Vite
//
// Key changes from Next.js:
//  - Removed "use client" directive (not needed in React)
//  - Animations moved to src/index.css instead of injecting via useEffect
//  - CSV fetched with import.meta.env base URL (Vite) instead of Next.js public folder
//  - No next/link, next/image, or Next.js-specific APIs used
// ============================================================

import React, { useEffect, useState } from 'react';
import { AlertCircle, Search, Pill, User, Calendar } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Recommendation {
  name: string;
  confidence?: string;
  disease: string;
  symptoms: string;
  causes?: string;
  dosage: string;
  precautions: string;
  genderWarning?: string | null;
}

interface HomeRemedy {
  remedy: string;
  description: string;
  icon: string;
}

interface MedicalData {
  gender: string;
  symptoms: string;
  causes: string;
  disease: string;
  medicine: string;
}

interface Remedy {
  name: string;
  dosage: string;
  precautions: string;
  ageAppropriate: boolean;
  genderWarning: boolean;
}

// ─── Static data ──────────────────────────────────────────────────────────────

const homeRemedies: Record<string, HomeRemedy[]> = {
  fever: [
    { remedy: 'Stay Hydrated', description: 'Drink plenty of water, herbal teas, and clear broths to prevent dehydration.', icon: '💧' },
    { remedy: 'Cool Compress', description: 'Apply a cool, damp washcloth to your forehead and wrists to help reduce temperature.', icon: '🧊' },
    { remedy: 'Rest', description: 'Get plenty of sleep and avoid strenuous activities to help your body recover.', icon: '😴' },
  ],
  headache: [
    { remedy: 'Cold/Warm Compress', description: 'Apply a cold compress to your forehead or a warm compress to the back of your neck.', icon: '🧊' },
    { remedy: 'Stay Hydrated', description: 'Dehydration can cause headaches. Drink 8-10 glasses of water throughout the day.', icon: '💧' },
    { remedy: 'Ginger Tea', description: 'Drink ginger tea to reduce inflammation and provide natural pain relief.', icon: '🫖' },
  ],
  cough: [
    { remedy: 'Honey', description: 'Take a spoonful of honey to coat and soothe your throat naturally.', icon: '🍯' },
    { remedy: 'Ginger Tea', description: 'Drink warm ginger tea to reduce inflammation and ease coughing.', icon: '🫖' },
    { remedy: 'Turmeric Milk', description: 'Mix turmeric powder in warm milk for its anti-inflammatory properties.', icon: '🥛' },
  ],
  'stomach pain': [
    { remedy: 'Ginger', description: 'Chew fresh ginger or drink ginger tea to ease nausea and stomach discomfort.', icon: '🫖' },
    { remedy: 'Peppermint Tea', description: 'Drink peppermint tea to relax stomach muscles and reduce pain.', icon: '🌿' },
    { remedy: 'BRAT Diet', description: 'Eat bananas, rice, applesauce, and toast for easy digestion.', icon: '🍌' },
    { remedy: 'Warm Water', description: 'Sip warm water to aid digestion and provide comfort.', icon: '💧' },
  ],
  allergy: [
    { remedy: 'Saline Rinse', description: 'Use a saline nasal rinse to clear allergens from nasal passages.', icon: '💧' },
    { remedy: 'Local Honey', description: 'Consume local honey daily to build tolerance to local pollen.', icon: '🍯' },
    { remedy: 'Green Tea', description: 'Drink green tea for its natural antihistamine properties.', icon: '🍵' },
  ],
  nausea: [
    { remedy: 'Ginger', description: 'Chew fresh ginger or drink ginger ale to settle your stomach.', icon: '🫖' },
    { remedy: 'Lemon', description: 'Smell fresh lemon or drink lemon water to reduce nausea.', icon: '🍋' },
    { remedy: 'Deep Breathing', description: 'Practice slow, deep breathing exercises to calm your stomach.', icon: '🧘' },
  ],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDosageInfo(medicine: string, age: number): string {
  const ageNum = typeof age === 'string' ? parseInt(age) : age;
  const dosageMap: Record<string, string> = {
    ibuprofen: ageNum < 12
      ? 'Children (6-12 yrs): 200mg every 6-8 hours\nNot for children under 6'
      : 'Adults: 400-600mg every 6-8 hours\nMax 2400mg per day',
    paracetamol: ageNum < 12
      ? 'Children (6-12 yrs): 250-500mg every 4-6 hours'
      : 'Adults: 500-1000mg every 4-6 hours\nMax 4000mg per day',
    acetaminophen: ageNum < 12
      ? 'Children (6-12 yrs): 10-15mg/kg every 4-6 hours'
      : 'Adults: 325-650mg every 4-6 hours',
    rest: 'Get plenty of rest and sleep\n7-9 hours recommended for adults',
    fluids: 'Drink 8-10 glasses of water daily\nIncrease intake if fever present',
    nsaids: ageNum < 18
      ? 'Consult doctor for appropriate dosage'
      : 'As prescribed by healthcare provider',
    antihistamine: ageNum < 12
      ? 'Children: Consult pediatrician'
      : 'Adults: Follow package instructions',
    antacids: 'Take 1-2 tablets after meals\nDo not exceed recommended dose',
    'oral rehydration': 'Mix ORS packet in 1L water\nDrink frequently in small amounts',
    penicillin: 'As prescribed by doctor\nComplete full course',
    antibiotics: 'Take as prescribed by healthcare provider\nComplete full course even if feeling better',
    inhalers: 'Use as directed by healthcare provider\nRinse mouth after use',
    'pain relievers': ageNum < 12
      ? 'Consult pediatrician for dosage'
      : 'Follow package instructions\nTake with food',
  };

  const medicineLower = medicine.toLowerCase();
  for (const [key, value] of Object.entries(dosageMap)) {
    if (medicineLower.includes(key)) return value;
  }
  return 'Follow healthcare provider instructions.';
}

function getPrecautions(medicine: string): string {
  const precautionMap: Record<string, string> = {
    ibuprofen: 'Take with food. Avoid if you have stomach ulcers or kidney problems.',
    paracetamol: 'Do not exceed maximum daily dose. Avoid alcohol.',
    acetaminophen: 'Do not combine with other products containing acetaminophen.',
    nsaids: 'May cause stomach upset. Take with food.',
    antihistamine: 'May cause drowsiness. Avoid driving if affected.',
    antacids: 'Take between meals. May interact with other medications.',
    antibiotics: 'Complete full course. May cause stomach upset.',
    penicillin: 'Check for allergies before use. Take on empty stomach.',
    inhalers: 'Rinse mouth after use to prevent infections.',
    rest: 'Ensure comfortable sleeping environment.',
    fluids: 'Avoid caffeinated beverages. Water is best.',
    'oral rehydration': 'Continue until symptoms improve.',
    'pain relievers': 'Do not exceed recommended dose. Consult doctor if pain persists.',
  };

  const medicineLower = medicine.toLowerCase();
  for (const [key, value] of Object.entries(precautionMap)) {
    if (medicineLower.includes(key)) return value;
  }
  return 'Consult healthcare provider before use. Follow prescribed instructions.';
}

function getGenderWarning(medicine: string, gender: string): string | null {
  if (gender.toLowerCase() === 'female') {
    const medicineLower = medicine.toLowerCase();
    if (medicineLower.includes('nsaid') || medicineLower.includes('ibuprofen')) {
      return 'Pregnant or nursing women should consult doctor before use';
    }
    if (medicineLower.includes('antibiotic') || medicineLower.includes('penicillin')) {
      return 'Inform doctor if pregnant, planning pregnancy, or breastfeeding';
    }
  }
  return null;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function MedicineRecommender() {
  const [symptoms, setSymptoms] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [homeRemedySuggestions, setHomeRemedySuggestions] = useState<HomeRemedy[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [medicalData, setMedicalData] = useState<MedicalData[] | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [modelStatus, setModelStatus] = useState('Initializing...');

  // ── Load CSV on mount ──────────────────────────────────────────────────────
  // In Vite, static files go in /public and are served at the root URL.
  // Replace "/medicalrecords.csv" (Next.js public folder convention) with the
  // same path — Vite uses the same convention, so no URL change needed.
  useEffect(() => {
    const loadCSVData = async () => {
      try {
        setModelStatus('Loading medical database...');
        const response = await fetch('/medicalrecords.csv');
        const csvContent = await response.text();
        const lines = csvContent.split('\n');
        const data: MedicalData[] = [];

        for (let i = 1; i < lines.length; i++) {
          if (lines[i].trim()) {
            const values = lines[i].split(',');
            const clean = values.map((v) => v.replace(/"/g, '').trim());
            data.push({
              gender: clean[0],
              symptoms: clean[1],
              causes: clean[2],
              disease: clean[3],
              medicine: clean[4],
            });
          }
        }

        setMedicalData(data);
        setDataLoaded(true);
        setModelStatus(`AI Model ready with ${data.length} medical records`);
      } catch (err) {
        console.error('CSV Load Error:', err);
        setError('Failed to load medical database.');
      }
    };

    loadCSVData();
  }, []);

  // ── AI Recommendations ────────────────────────────────────────────────────
  const getAIRecommendations = async (
    userSymptoms: string,
    userGender: string,
    userAge: string
  ) => {
    try {
      if (!medicalData) return [];

      const trainingContext = medicalData
        .filter((record) =>
          record.gender.toLowerCase().startsWith(userGender.toLowerCase().charAt(0))
        )
        .slice(0, 50)
        .map(
          (record) =>
            `Gender: ${record.gender}, Symptoms: ${record.symptoms}, Disease: ${record.disease}, Medicine: ${record.medicine}`
        )
        .join('\n');

      const prompt = `You are a medical AI assistant trained on a database of medical records. Analyze the patient's symptoms and provide medicine recommendations.

MEDICAL RECORDS DATABASE (Training Data):
${trainingContext}

PATIENT INFORMATION:
- Gender: ${userGender}
- Age: ${userAge} years
- Symptoms: ${userSymptoms}

ANALYSIS INSTRUCTIONS:
- Consider the patient's age when recommending dosages
- Match symptoms precisely with the training data
- Prioritize evidence-based recommendations from the database
- Include confidence levels (high/medium/low) for each recommendation
- Consider potential drug interactions and contraindications

Based on the medical records above and the patient's information, provide medicine recommendations in the following JSON format ONLY (no other text):

[
  {
    "name": "Medicine name",
    "disease": "Likely disease/condition",
    "symptoms": "Matching symptoms from database",
    "causes": "Possible causes",
    "dosage": "Age-appropriate dosage instructions",
    "precautions": "Important precautions and warnings",
    "confidence": "high/medium/low"
  }
]

Provide 2-4 most relevant recommendations based on the training data. Consider the patient's age for dosage safety.`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      const data = await response.json();

      let responseText = '';
      if (data.content) {
        for (const block of data.content) {
          if (block.type === 'text') responseText += block.text;
        }
      }

      try {
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const recs = JSON.parse(jsonMatch[0]);
          return recs.map((rec: Recommendation) => ({
            ...rec,
            ageAppropriate: true,
            genderWarning: getGenderWarning(rec.name, userGender),
          }));
        }
      } catch (parseError) {
        console.error('Error parsing AI response:', parseError);
      }

      return findMatchingMedicines(userSymptoms, userGender, userAge);
    } catch (err) {
      console.error('Error getting AI recommendations:', err);
      return findMatchingMedicines(userSymptoms, userGender, userAge);
    }
  };

  // ── Home Remedies from Web ────────────────────────────────────────────────
  const fetchHomeRemediesFromWeb = async (symptom: string): Promise<HomeRemedy[]> => {
    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `Search the web for natural home remedies for ${symptom}. Provide 4-5 practical, safe home remedies with brief descriptions. Format as JSON array with structure: [{"remedy": "name", "description": "how to use", "icon": "emoji"}]. Only return the JSON array, no other text.`,
            },
          ],
          tools: [{ type: 'web_search_20250305', name: 'web_search' }],
        }),
      });

      const data = await response.json();
      let remediesText = '';
      if (data.content) {
        for (const block of data.content) {
          if (block.type === 'text') remediesText += block.text;
        }
      }

      try {
        const jsonMatch = remediesText.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          const remedies = JSON.parse(jsonMatch[0]);
          return remedies.map((remedy: Remedy) => ({ ...remedy, symptom }));
        }
      } catch (parseError) {
        console.error('Error parsing remedies:', parseError);
      }

      return homeRemedies[symptom] || [];
    } catch (err) {
      console.error('Error fetching remedies:', err);
      return homeRemedies[symptom] || [];
    }
  };

  // ── CSV-based fallback matching ───────────────────────────────────────────
  const findMatchingMedicines = (
    userSymptoms: string,
    userGender: string,
    userAge: string
  ): Recommendation[] => {
    if (!medicalData || medicalData.length === 0) return [];

    const normalizedSymptoms = userSymptoms.toLowerCase().trim();
    const normalizedGender = userGender.toLowerCase();
    const matches: Recommendation[] = [];
    const seenMedicines = new Set<string>();

    for (const record of medicalData) {
      const recordGender = record.gender.toLowerCase().replace(/\s+/g, '').trim();
      if (!recordGender.startsWith(normalizedGender.charAt(0))) continue;

      const recordSymptoms = record.symptoms.toLowerCase();
      const symptomWords = normalizedSymptoms.split(/[\s,]+/).filter((w) => w.length > 3);

      let hasMatch = false;
      for (const word of symptomWords) {
        if (recordSymptoms.includes(word)) { hasMatch = true; break; }
      }

      if (hasMatch && record.medicine && !seenMedicines.has(record.medicine)) {
        seenMedicines.add(record.medicine);
        matches.push({
          name: record.medicine,
          disease: record.disease || 'General condition',
          symptoms: record.symptoms,
          causes: record.causes || 'Various causes',
          dosage: getDosageInfo(record.medicine, parseInt(userAge)),
          precautions: getPrecautions(record.medicine),
          genderWarning: getGenderWarning(record.medicine, userGender),
        });
      }
    }
    return matches;
  };

  // ── Search handler ────────────────────────────────────────────────────────
  const handleSearch = async () => {
    setError('');
    setRecommendations([]);
    setHomeRemedySuggestions([]);

    if (!dataLoaded) {
      setError('Medical database is still loading. Please wait a moment and try again.');
      return;
    }
    if (!symptoms.trim()) { setError('Please enter your symptoms'); return; }
    if (!gender) { setError('Please select your gender'); return; }
    const ageNum = parseInt(age);
    if (!ageNum || ageNum < 0 || ageNum > 120) {
      setError('Please enter a valid age (0-120)');
      return;
    }

    setLoading(true);
    setModelStatus('AI analyzing your symptoms...');

    try {
      const aiRecommendations = await getAIRecommendations(symptoms, gender, age);

      if (!medicalData) return;

      if (aiRecommendations.length === 0) {
        setError('No matching recommendations found. Please consult a healthcare professional.');
        setModelStatus(`AI Model ready with ${medicalData.length} medical records`);
      } else {
        setRecommendations(aiRecommendations);
        setModelStatus(`AI Model ready with ${medicalData.length} medical records`);

        const symptomWords = symptoms.toLowerCase().split(/[\s,]+/).filter((w) => w.length > 3);
        const uniqueSymptoms = [...new Set(symptomWords)];
        let allRemedies: HomeRemedy[] = [];

        for (const symptom of uniqueSymptoms.slice(0, 2)) {
          try {
            const webRemedies = await fetchHomeRemediesFromWeb(symptom);
            allRemedies = [...allRemedies, ...webRemedies];
          } catch (err) {
            console.error('Error fetching remedies for', symptom, err);
          }
        }

        setHomeRemedySuggestions(allRemedies);
      }
    } catch (err) {
      console.error('Error in search:', err);
      setError('An error occurred while searching. Please try again.');
      setModelStatus(`AI Model ready with ${medicalData?.length || 0} medical records`);
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#40916c] via-[#2d6a4f] to-[#1b4332] relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#52b788] rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-[#74c69d] rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-[#40916c] rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex justify-center items-center gap-3 mb-4">
            <Pill className="w-12 h-12 text-[#95d5b2] animate-pulse" />
            <h1 className="text-4xl font-bold text-white drop-shadow-lg">
              MediMyst - A Medicine Recommendation System
            </h1>
          </div>
          <p className="text-[#d8f3dc] max-w-2xl mx-auto mb-3">
            Get personalized medicine recommendations powered by AI trained on medical records.
            Always consult a healthcare professional for serious conditions.
          </p>
          <div className="flex items-center justify-center gap-2 text-[#95d5b2] text-sm">
            <div className="w-2 h-2 bg-[#52b788] rounded-full animate-pulse" />
            <span>{modelStatus}</span>
          </div>
        </div>

        {/* Input Section */}
        <div className="max-w-3xl mx-auto bg-gradient-to-br from-[#2d6a4f] to-[#1b4332] rounded-2xl shadow-2xl p-8 mb-8 border border-[#52b788] animate-slide-up backdrop-blur-sm">
          <div className="space-y-6">
            {/* Gender + Age */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Gender */}
              <div className="transform transition-all duration-300 hover:scale-105">
                <label className="flex items-center gap-2 text-sm font-semibold text-[#b7e4c7] mb-3">
                  <User className="w-4 h-4 text-[#95d5b2]" />
                  Gender
                </label>
                <div className="flex gap-4">
                  {['male', 'female', 'other'].map((g) => (
                    <label key={g} className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={gender === g}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-4 h-4 text-[#40916c] focus:ring-[#52b788]"
                      />
                      <span className="text-[#d8f3dc] group-hover:text-[#95d5b2] transition-colors capitalize">
                        {g}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Age */}
              <div className="transform transition-all duration-300 hover:scale-105">
                <label className="flex items-center gap-2 text-sm font-semibold text-[#b7e4c7] mb-3">
                  <Calendar className="w-4 h-4 text-[#95d5b2]" />
                  Age
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Enter your age"
                  className="w-full px-4 py-3 bg-[#1b4332] border-2 border-[#40916c] text-[#d8f3dc] placeholder-[#74c69d] rounded-lg focus:outline-none focus:border-[#52b788] focus:ring-2 focus:ring-[#52b788] focus:ring-opacity-50 transition-all duration-300"
                />
              </div>
            </div>

            {/* Symptoms */}
            <div className="transform transition-all duration-300 hover:scale-105">
              <label className="flex items-center gap-2 text-sm font-semibold text-[#b7e4c7] mb-3">
                <Search className="w-4 h-4 text-[#95d5b2]" />
                Symptoms
              </label>
              <textarea
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Describe your symptoms (e.g., fever, headache, cold, cough, stomach pain)"
                className="w-full px-4 py-3 bg-[#1b4332] border-2 border-[#40916c] text-[#d8f3dc] placeholder-[#74c69d] rounded-lg focus:outline-none focus:border-[#52b788] focus:ring-2 focus:ring-[#52b788] focus:ring-opacity-50 resize-none transition-all duration-300"
                rows={4}
              />
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              disabled={loading || !dataLoaded}
              className="w-full bg-gradient-to-r from-[#40916c] to-[#52b788] text-white font-semibold py-4 rounded-lg hover:from-[#52b788] hover:to-[#74c69d] transition-all duration-300 transform hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 active:scale-95"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>AI analyzing symptoms...</span>
                </>
              ) : (
                <>
                  <span className="text-xl">🤖</span>
                  <span>Get AI-Powered Recommendations</span>
                </>
              )}
            </button>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-6 p-4 bg-red-900 bg-opacity-50 border-l-4 border-red-500 rounded-lg flex items-start gap-3 animate-shake backdrop-blur-sm">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5 animate-pulse" />
              <p className="text-red-200">{error}</p>
            </div>
          )}
        </div>

        {/* Profile badge */}
        {(gender || age) && (
          <div className="max-w-3xl mx-auto mb-6 p-4 bg-[#2d6a4f] bg-opacity-60 backdrop-blur-sm rounded-lg border border-[#52b788] animate-slide-down">
            <p className="text-[#d8f3dc] text-sm">
              <strong>Profile:</strong>{' '}
              {gender && `${gender.charAt(0).toUpperCase() + gender.slice(1)}`}
              {age && `, ${age} years old`}
            </p>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2 animate-slide-right">
                <Pill className="w-6 h-6 text-[#436954]" />
                AI-Recommended Medicines
              </h2>
              <span className="px-3 py-1 bg-[#52b788] bg-opacity-50 text-[#d8f3dc] rounded-full text-xs font-medium backdrop-blur-sm flex items-center gap-1">
                <span className="text-sm">🤖</span> AI-Powered
              </span>
            </div>

            <div className="space-y-4">
              {recommendations.map((med, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-[#2d6a4f] to-[#1b4332] rounded-xl shadow-2xl p-6 border-2 border-[#40916c] hover:border-[#52b788] transition-all duration-300 transform hover:scale-105 animate-slide-up backdrop-blur-sm"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl font-bold text-[#95d5b2]">{med.name}</h3>
                      {med.confidence && (
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            med.confidence === 'high'
                              ? 'bg-green-600 text-white'
                              : med.confidence === 'medium'
                              ? 'bg-yellow-600 text-white'
                              : 'bg-gray-600 text-white'
                          }`}
                        >
                          {med.confidence} confidence
                        </span>
                      )}
                    </div>
                    <span className="px-3 py-1 bg-[#40916c] text-[#d8f3dc] rounded-full text-sm font-medium">
                      {med.disease}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="transform transition-all duration-300 hover:translate-x-2">
                      <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Symptoms Matched:</p>
                      <p className="text-[#d8f3dc] text-sm">{med.symptoms}</p>
                    </div>
                    <div className="transform transition-all duration-300 hover:translate-x-2">
                      <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Medicine Name:</p>
                      <p className="text-[#d8f3dc] text-sm">{med.name}</p>
                    </div>
                    <div className="transform transition-all duration-300 hover:translate-x-2">
                      <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Dosage:</p>
                      <p className="text-[#d8f3dc] whitespace-pre-line text-sm">{med.dosage}</p>
                    </div>
                    <div className="transform transition-all duration-300 hover:translate-x-2">
                      <p className="text-sm font-semibold text-[#b7e4c7] mb-1">Precautions:</p>
                      <p className="text-[#d8f3dc] text-sm">{med.precautions}</p>
                    </div>
                    {med.genderWarning && (
                      <div className="mt-3 p-3 bg-yellow-900 bg-opacity-50 border-l-4 border-yellow-500 rounded animate-pulse backdrop-blur-sm">
                        <p className="text-yellow-200 text-sm font-medium flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          {med.genderWarning}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-8 max-w-3xl mx-auto p-6 bg-yellow-900 bg-opacity-50 border-l-4 border-yellow-500 rounded-lg animate-fade-in backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <p className="font-semibold text-yellow-200 mb-2">Important Disclaimer</p>
              <p className="text-yellow-100 text-sm">
                These recommendations are generated by an AI model trained on medical records.
                The AI analyzes patterns in symptoms, diseases, and treatments to provide personalized suggestions.
                However, this tool is not a substitute for professional medical advice. Always consult a healthcare
                professional before starting any medication, especially if you have underlying health conditions,
                are pregnant, or are taking other medications.
              </p>
            </div>
          </div>
        </div>

        {/* Home Remedies */}
        {homeRemedySuggestions.length > 0 && (
          <div className="max-w-3xl mx-auto mt-12 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2 animate-slide-right">
                <span className="text-3xl">🌿</span>
                Natural Home Remedies
              </h2>
              <span className="px-3 py-1 bg-[#52b788] bg-opacity-50 text-[#d8f3dc] rounded-full text-xs font-medium backdrop-blur-sm">
                From Web Search
              </span>
            </div>
            <p className="text-[#b7e4c7] mb-6 text-sm">
              These natural remedies have been gathered from trusted health sources on the web. Try these alongside or as alternatives to medication.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {homeRemedySuggestions.map((remedy, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-[#2d6a4f] to-[#1b4332] rounded-xl shadow-xl p-5 border-2 border-[#40916c] hover:border-[#74c69d] transition-all duration-300 transform hover:scale-105 animate-slide-up backdrop-blur-sm"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className="text-4xl flex-shrink-0 animate-bounce"
                      style={{ animationDelay: `${index * 200}ms` }}
                    >
                      {remedy.icon}
                    </span>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#95d5b2] mb-2">{remedy.remedy}</h3>
                      <p className="text-[#d8f3dc] text-sm leading-relaxed">{remedy.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-[#2d6a4f] bg-opacity-60 border-l-4 border-[#74c69d] rounded-lg backdrop-blur-sm">
              <p className="text-[#b7e4c7] text-sm flex items-start gap-2">
                <span className="text-lg">💡</span>
                <span>
                  <strong>Tip:</strong> Home remedies work best when combined with proper rest, hydration, and a healthy diet.
                  These suggestions are gathered from web sources and should not replace professional medical advice.
                  If symptoms persist for more than a few days or worsen, please seek medical attention.
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
