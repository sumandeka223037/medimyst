import React from 'react'
import { HomeRemedy } from '../hooks/useApi'
import { Leaf } from 'lucide-react'

interface Props { remedies: HomeRemedy[] }

export default function HomeRemedies({ remedies }: Props) {
  if (!remedies.length) return null

  return (
    <section style={{ maxWidth: 760, margin: '2.5rem auto 0' }} className="anim-fade-in">
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.2rem' }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'rgba(22,160,99,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Leaf size={15} color="var(--accent)" />
        </div>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: '1.25rem',
          fontWeight: 700, color: 'var(--text)', margin: 0,
        }}>
          Natural Home Remedies
        </h2>
        <span style={{
          marginLeft: 'auto', fontSize: '0.72rem', fontWeight: 600,
          padding: '3px 10px', borderRadius: 20,
          background: 'rgba(34,201,126,0.1)', color: 'var(--accent)',
          textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>
          {remedies.length} tips
        </span>
      </div>

      {/* Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: '0.9rem',
      }}>
        {remedies.map((r, i) => (
          <div
            key={i}
            className="anim-fade-up"
            style={{
              animationDelay: `${i * 60}ms`,
              background: 'var(--card)', border: '1px solid var(--border)',
              borderRadius: 12, padding: '1.1rem',
              transition: 'border-color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
          >
            <span style={{ fontSize: '1.8rem', display: 'block', marginBottom: 8 }}>{r.icon}</span>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>{r.name}</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.55, margin: 0 }}>{r.description}</p>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div style={{
        marginTop: '1.2rem', padding: '12px 16px',
        background: 'rgba(251,191,36,0.06)', border: '1px solid rgba(251,191,36,0.2)',
        borderRadius: 10, fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.6,
      }}>
        💡 <strong style={{ color: 'var(--warning)' }}>Tip:</strong> Home remedies complement rest, hydration, and a healthy diet. They do not replace professional medical advice — if symptoms persist or worsen, please consult a doctor.
      </div>
    </section>
  )
}
