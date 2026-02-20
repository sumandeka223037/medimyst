import React, { useState, useEffect } from 'react'
import { Search, User, Calendar, ChevronDown } from 'lucide-react'
import { getSymptomsList } from '../hooks/useApi'

interface Props {
  onSearch: (symptoms: string, gender: string, age: string) => void
  loading: boolean
}

export default function SearchForm({ onSearch, loading }: Props) {
  const [symptoms, setSymptoms] = useState('')
  const [gender, setGender] = useState('')
  const [age, setAge] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [allSymptoms, setAllSymptoms] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getSymptomsList().then(setAllSymptoms).catch(() => {})
  }, [])

  const handleSymptomsChange = (val: string) => {
    setSymptoms(val)
    if (val.length >= 2) {
      const filtered = allSymptoms.filter(s =>
        s.toLowerCase().includes(val.toLowerCase())
      ).slice(0, 6)
      setSuggestions(filtered)
      setShowSuggestions(filtered.length > 0)
    } else {
      setShowSuggestions(false)
    }
  }

  const handleSubmit = () => {
    setError('')
    if (!symptoms.trim()) { setError('Please describe your symptoms.'); return }
    if (!gender) { setError('Please select your gender.'); return }
    if (!age || Number(age) < 0 || Number(age) > 120) { setError('Please enter a valid age (0–120).'); return }
    onSearch(symptoms, gender, age)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    background: 'var(--bg)',
    border: '1.5px solid var(--border)',
    borderRadius: 10,
    color: 'var(--text)',
    fontSize: '0.95rem',
    fontFamily: 'var(--font-body)',
    outline: 'none',
    transition: 'border-color 0.2s',
  }

  const labelStyle: React.CSSProperties = {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: '0.8rem', fontWeight: 600,
    color: 'var(--muted)', textTransform: 'uppercase',
    letterSpacing: '0.06em', marginBottom: 8,
  }

  return (
    <div style={{
      background: 'var(--card)',
      border: '1px solid var(--border)',
      borderRadius: 16, padding: '2rem',
      maxWidth: 760, margin: '0 auto',
    }}>
      <h2 style={{
        fontFamily: 'var(--font-display)', fontSize: '1.5rem',
        fontWeight: 700, marginBottom: '1.5rem',
        background: 'linear-gradient(135deg, var(--text), var(--accent))',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>
        Find Your Recommendations
      </h2>

      {/* Gender + Age row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem', marginBottom: '1.2rem' }}>
        {/* Gender */}
        <div>
          <label style={labelStyle}><User size={13} /> Gender</label>
          <div style={{ display: 'flex', gap: 10 }}>
            {['Male', 'Female', 'Other'].map(g => (
              <label key={g} style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 6, cursor: 'pointer', padding: '10px',
                borderRadius: 8, border: '1.5px solid',
                borderColor: gender === g ? 'var(--accent)' : 'var(--border)',
                background: gender === g ? 'var(--accent-glow)' : 'transparent',
                color: gender === g ? 'var(--accent)' : 'var(--muted)',
                fontSize: '0.88rem', fontWeight: 500,
                transition: 'all 0.15s',
              }}>
                <input
                  type="radio" name="gender" value={g}
                  checked={gender === g}
                  onChange={e => setGender(e.target.value)}
                  style={{ display: 'none' }}
                />
                {g}
              </label>
            ))}
          </div>
        </div>

        {/* Age */}
        <div>
          <label style={labelStyle}><Calendar size={13} /> Age</label>
          <input
            type="number" min="0" max="120"
            value={age} onChange={e => setAge(e.target.value)}
            placeholder="e.g. 28"
            style={inputStyle}
            onFocus={e => (e.target.style.borderColor = 'var(--accent)')}
            onBlur={e => (e.target.style.borderColor = 'var(--border)')}
          />
        </div>
      </div>

      {/* Symptoms */}
      <div style={{ marginBottom: '1.4rem', position: 'relative' }}>
        <label style={labelStyle}><Search size={13} /> Symptoms</label>
        <textarea
          value={symptoms}
          onChange={e => handleSymptomsChange(e.target.value)}
          onFocus={() => symptoms.length >= 2 && setShowSuggestions(suggestions.length > 0)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          placeholder="Describe symptoms — e.g. fever, headache, sore throat…"
          rows={3}
          style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
          onFocusCapture={e => (e.target.style.borderColor = 'var(--accent)')}
          onBlurCapture={e => (e.target.style.borderColor = 'var(--border)')}
        />
        {/* Autocomplete */}
        {showSuggestions && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0,
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 8, zIndex: 50, overflow: 'hidden', marginTop: 4,
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}>
            {suggestions.map(s => (
              <div key={s}
                onMouseDown={() => { setSymptoms(s); setShowSuggestions(false) }}
                style={{
                  padding: '10px 14px', cursor: 'pointer',
                  fontSize: '0.9rem', color: 'var(--text)',
                  borderBottom: '1px solid var(--border)',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {s}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="anim-shake" style={{
          marginBottom: '1rem', padding: '10px 14px',
          background: 'rgba(248,113,113,0.1)', border: '1px solid var(--danger)',
          borderRadius: 8, fontSize: '0.87rem', color: 'var(--danger)',
        }}>
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        style={{
          width: '100%', padding: '14px',
          background: loading
            ? 'var(--bg2)'
            : 'linear-gradient(135deg, var(--accent), var(--accent2))',
          border: 'none', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer',
          color: '#fff', fontSize: '1rem', fontWeight: 600,
          fontFamily: 'var(--font-body)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          transition: 'opacity 0.2s, transform 0.1s',
          opacity: loading ? 0.7 : 1,
        }}
        onMouseEnter={e => !loading && (e.currentTarget.style.transform = 'scale(1.01)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        {loading ? (
          <>
            <span style={{
              width: 18, height: 18, border: '2.5px solid rgba(255,255,255,0.3)',
              borderTopColor: '#fff', borderRadius: '50%',
              animation: 'spin 0.7s linear infinite',
              display: 'inline-block',
            }} />
            Searching database…
          </>
        ) : (
          <><Search size={18} /> Search Recommendations</>
        )}
      </button>
    </div>
  )
}
