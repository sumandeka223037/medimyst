import React from 'react'
import { Activity } from 'lucide-react'

interface HeaderProps { dbConnected: boolean }

export default function Header({ dbConnected }: HeaderProps) {
  return (
    <header style={{
      borderBottom: '1px solid var(--border)',
      background: 'rgba(11,15,26,0.85)',
      backdropFilter: 'blur(12px)',
      position: 'sticky', top: 0, zIndex: 100,
      padding: '0 2rem',
    }}>
      <div style={{
        maxWidth: 1100, margin: '0 auto',
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: 64,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), #0ea560)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Activity size={18} color="#fff" />
          </div>
          <span style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.3rem', fontWeight: 900,
            letterSpacing: '-0.5px', color: 'var(--text)',
          }}>
            Medi<span style={{ color: 'var(--accent)' }}>Myst</span>
          </span>
        </div>

        {/* DB Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem' }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: dbConnected ? 'var(--accent)' : 'var(--danger)',
            display: 'inline-block',
            boxShadow: dbConnected ? '0 0 6px var(--accent)' : 'none',
          }} />
          <span style={{ color: 'var(--muted)' }}>
            {dbConnected ? 'Database connected' : 'Database offline'}
          </span>
        </div>
      </div>
    </header>
  )
}
