import React, { useEffect, useState } from 'react'
import { AlertCircle, Pill, ChevronRight } from 'lucide-react'
import Header from './components/Header'
import SearchForm from './components/SearchForm'
import RecommendationCard from './components/RecommendationCard'
import HomeRemedies from './components/HomeRemedies'
import {
  searchRecommendations,
  getHomeRemedies,
  checkHealth,
  Recommendation,
  HomeRemedy,
} from './hooks/useApi'

export default function App() {
  const [dbConnected, setDbConnected] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [remedies, setRemedies] = useState<HomeRemedy[]>([])
  const [searched, setSearched] = useState(false)
  const [profile, setProfile] = useState<{ gender: string; age: string } | null>(null)

  // Check DB connection on mount
  useEffect(() => {
    checkHealth().then(setDbConnected)
    const interval = setInterval(() => checkHealth().then(setDbConnected), 15000)
    return () => clearInterval(interval)
  }, [])

  const handleSearch = async (symptoms: string, gender: string, age: string) => {
    setLoading(true)
    setError('')
    setRecommendations([])
    setRemedies([])
    setSearched(true)
    setProfile({ gender, age })

    try {
      const [recs, rem] = await Promise.all([
        searchRecommendations({ symptoms, gender, age: Number(age) }),
        getHomeRemedies(symptoms),
      ])

      setRecommendations(recs)
      setRemedies(rem)

      if (recs.length === 0) {
        setError('No matching records found for your profile. Try different symptoms or consult a healthcare professional.')
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || 'Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header dbConnected={dbConnected} />

      {/* Hero */}
      <section style={{
        textAlign: 'center', padding: '4rem 2rem 3rem',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Glow blobs */}
        <div style={{
          position: 'absolute', top: '-80px', left: '50%', transform: 'translateX(-50%)',
          width: 600, height: 300,
          background: 'radial-gradient(ellipse, rgba(34,201,126,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div className="anim-fade-up">
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '5px 14px', borderRadius: 20, marginBottom: '1.2rem',
            border: '1px solid rgba(34,201,126,0.3)',
            background: 'rgba(34,201,126,0.06)',
            fontSize: '0.78rem', color: 'var(--accent)', fontWeight: 600,
          }}>
            <Pill size={12} /> AI-Powered Medicine Recommender
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 5vw, 3.2rem)',
            fontWeight: 900, lineHeight: 1.1,
            marginBottom: '1rem', color: 'var(--text)',
          }}>
            Describe your symptoms.<br />
            <span style={{
              background: 'linear-gradient(135deg, var(--accent) 0%, #60efbc 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              Get matched instantly.
            </span>
          </h1>

          <p style={{
            color: 'var(--muted)', maxWidth: 480, margin: '0 auto 2.5rem',
            fontSize: '1rem', lineHeight: 1.7,
          }}>
            MediMyst searches our curated medical database to find the most relevant medicine recommendations for your symptoms, gender, and age.
          </p>
        </div>

        {/* Stats bar */}
        <div className="anim-fade-up" style={{
          animationDelay: '100ms',
          display: 'flex', justifyContent: 'center', gap: '2.5rem',
          marginBottom: '2.5rem', flexWrap: 'wrap',
        }}>
          {[
            { value: '134+', label: 'Medical Records' },
            { value: '40+', label: 'Diseases' },
            { value: '50+', label: 'Medicines' },
            { value: '10+', label: 'Remedy Categories' },
          ].map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: '1.4rem',
                fontWeight: 900, color: 'var(--accent)',
              }}>{stat.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 500 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main content */}
      <main style={{ padding: '0 1.5rem 4rem', maxWidth: 800, margin: '0 auto' }}>
        {/* Search */}
        <div className="anim-fade-up" style={{ animationDelay: '150ms' }}>
          <SearchForm onSearch={handleSearch} loading={loading} />
        </div>

        {/* Profile badge */}
        {profile && !loading && (
          <div className="anim-fade-in" style={{
            maxWidth: 760, margin: '1rem auto 0',
            padding: '10px 16px', borderRadius: 8,
            background: 'var(--card)', border: '1px solid var(--border)',
            fontSize: '0.83rem', color: 'var(--muted)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <ChevronRight size={13} color="var(--accent)" />
            <strong style={{ color: 'var(--text)' }}>Profile:</strong>
            {profile.gender}, {profile.age} years old
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="anim-shake" style={{
            maxWidth: 760, margin: '1.2rem auto 0',
            padding: '14px 16px',
            background: 'rgba(248,113,113,0.07)',
            border: '1px solid rgba(248,113,113,0.3)',
            borderRadius: 10, display: 'flex', gap: 10,
          }}>
            <AlertCircle size={17} color="var(--danger)" style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontSize: '0.88rem', color: 'var(--danger)', margin: 0 }}>{error}</p>
          </div>
        )}

        {/* Results */}
        {recommendations.length > 0 && !loading && (
          <section style={{ maxWidth: 760, margin: '2rem auto 0' }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: '1rem',
            }}>
              <h2 style={{
                fontFamily: 'var(--font-display)', fontSize: '1.25rem',
                fontWeight: 700, color: 'var(--text)', margin: 0,
              }}>
                Recommendations
              </h2>
              <span style={{
                fontSize: '0.72rem', fontWeight: 600, padding: '3px 10px',
                borderRadius: 20, background: 'var(--accent-glow)', color: 'var(--accent)',
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}>
                {recommendations.length} found
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {recommendations.map((rec, i) => (
                <RecommendationCard key={rec._id || i} rec={rec} index={i} />
              ))}
            </div>
          </section>
        )}

        {/* Home Remedies */}
        {remedies.length > 0 && !loading && (
          <HomeRemedies remedies={remedies} />
        )}

        {/* Empty state after search */}
        {searched && !loading && recommendations.length === 0 && !error && (
          <div className="anim-fade-in" style={{
            maxWidth: 760, margin: '2rem auto', textAlign: 'center',
            padding: '3rem 2rem', background: 'var(--card)',
            border: '1px solid var(--border)', borderRadius: 14,
          }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.8rem' }}>🔍</div>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
              No records matched your profile. Try different keywords or consult a healthcare professional.
            </p>
          </div>
        )}

        {/* Disclaimer */}
        <div style={{
          maxWidth: 760, margin: '2.5rem auto 0',
          padding: '14px 18px',
          background: 'rgba(251,191,36,0.05)',
          border: '1px solid rgba(251,191,36,0.2)',
          borderRadius: 10, fontSize: '0.8rem',
          color: 'var(--muted)', lineHeight: 1.65,
        }}>
          ⚕️ <strong style={{ color: 'var(--warning)' }}>Medical Disclaimer:</strong> MediMyst provides informational recommendations only and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional before starting any medication.
        </div>
      </main>
    </div>
  )
}
