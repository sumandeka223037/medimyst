import React from 'react'
import { AlertTriangle, Shield, Pill, Activity } from 'lucide-react'
import { Recommendation } from '../hooks/useApi'

interface Props { rec: Recommendation; index: number }

const confidenceColor = { high: '#22c97e', medium: '#fbbf24', low: '#94a3b8' }
const confidenceBg    = { high: 'rgba(34,201,126,0.1)', medium: 'rgba(251,191,36,0.1)', low: 'rgba(148,163,184,0.1)' }

export default function RecommendationCard({ rec, index }: Props) {
  return (
    <div
      className="anim-fade-up"
      style={{
        animationDelay: `${index * 80}ms`,
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderRadius: 14, padding: '1.5rem',
        transition: 'border-color 0.2s, transform 0.2s',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--accent)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'var(--accent-glow)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Pill size={18} color="var(--accent)" />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)', margin: 0 }}>{rec.name}</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{rec.disease}</span>
          </div>
        </div>

        {/* Confidence badge */}
        <span style={{
          padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600,
          color: confidenceColor[rec.confidence],
          background: confidenceBg[rec.confidence],
          textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap',
        }}>
          {rec.confidence} match
        </span>
      </div>

      {/* Info grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem', marginBottom: '0.8rem' }}>
        <InfoBlock label="Symptoms Matched" value={rec.symptoms} icon={<Activity size={12} />} />
        <InfoBlock label="Likely Cause" value={rec.causes || 'Various factors'} icon={<Activity size={12} />} />
        <InfoBlock label="Dosage" value={rec.dosage} icon={<Pill size={12} />} fullWidth={false} />
        <InfoBlock label="Precautions" value={rec.precautions} icon={<Shield size={12} />} fullWidth={false} />
      </div>

      {/* Gender warning */}
      {rec.genderWarning && (
        <div style={{
          display: 'flex', gap: 8, alignItems: 'flex-start',
          padding: '10px 12px', marginTop: 6,
          background: 'rgba(251,191,36,0.08)', borderLeft: '3px solid var(--warning)',
          borderRadius: '0 8px 8px 0',
        }}>
          <AlertTriangle size={14} color="var(--warning)" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: '0.82rem', color: 'var(--warning)', margin: 0 }}>{rec.genderWarning}</p>
        </div>
      )}
    </div>
  )
}

function InfoBlock({ label, value, icon, fullWidth }: { label: string; value: string; icon: React.ReactNode; fullWidth?: boolean }) {
  return (
    <div style={{ gridColumn: fullWidth ? '1/-1' : undefined }}>
      <p style={{
        fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase',
        letterSpacing: '0.06em', color: 'var(--muted)',
        display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4,
      }}>
        {icon}{label}
      </p>
      <p style={{ fontSize: '0.87rem', color: 'var(--text)', lineHeight: 1.55, margin: 0, whiteSpace: 'pre-line' }}>{value}</p>
    </div>
  )
}
