import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

export default function Verified() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { name = '', returning = false } = location.state || {}
  const [phase, setPhase] = useState('animating')

  useEffect(() => {
    // After 2.2s animation, show the choice screen
    const t = setTimeout(() => setPhase('done'), 2200)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">

      {/* Blurred background — only visible after animation */}
      {phase === 'done' && (
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: "url('/verified.png')",
            backgroundSize: 'cover',
            backgroundPosition: 'center 30%',
            filter: 'blur(1px)',
            opacity: 0.35,
            transform: 'scale(1.05)',
          }}
        />
      )}

      {/* ── GPay-style verification animation ── */}
      {phase === 'animating' && (
        <div className="relative z-10 flex flex-col items-center gap-6 w-full justify-center min-h-screen">
          <div className="relative w-32 h-32">
            {/* Outer pulse ring */}
            <span className="absolute inset-0 rounded-full bg-orange-100 animate-ping opacity-60" />
            {/* Circle */}
            <svg viewBox="0 0 100 100" className="w-32 h-32 absolute inset-0">
              <circle
                cx="50" cy="50" r="44"
                fill="none"
                stroke="#ff7300ff"
                strokeWidth="5"
                strokeDasharray="276"
                strokeDashoffset="276"
                strokeLinecap="round"
                style={{
                  animation: 'drawCircle 0.8s ease forwards 0.1s',
                }}
              />
              {/* Checkmark */}
              <polyline
                points="28,52 44,68 72,36"
                fill="none"
                stroke="#fc6d00ff"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="60"
                strokeDashoffset="60"
                style={{
                  animation: 'drawCheck 0.5s ease forwards 0.9s',
                }}
              />
            </svg>
          </div>
          <p className="text-gray-600 text-lg tracking-wide animate-pulse">Verified.....!!</p>

          <style>{`
            @keyframes drawCircle {
              to { stroke-dashoffset: 0; }
            }
            @keyframes drawCheck {
              to { stroke-dashoffset: 0; }
            }
          `}</style>
        </div>
      )}

      {/* ── Choice screen after animation ── */}
      {phase === 'done' && (
        <div
          className="relative z-10 flex flex-col items-center justify-center gap-8 w-full max-w-md mx-auto text-center"
          style={{ animation: 'fadeIn 0.5s ease' }}
        >
          {/* Success badge */}
          <div className="flex flex-col gap-2">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-11 h-11">
                <circle cx="50" cy="50" r="44" fill="none" stroke="#f97316" strokeWidth="5" />
                <polyline points="28,52 44,68 72,36" fill="none" stroke="#f97316" strokeWidth="6"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2 className="text-3xl text-gray-900 mt-2">
              {returning && name ? `Welcome back,\n${name}!` : 'Verified\nSuccessfully!'}
            </h2>
            <p className="text-gray-500 text-sm">What would you like to do today?</p>
          </div>

          {/* Buttons — stacked vertically */}
          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={() => navigate('/booking')}
              onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316'; e.currentTarget.style.border='1.5px solid #f97316' }}
              onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white'; e.currentTarget.style.border='1.5px solid #f97316' }}
              style={{ background: '#f97316', color: 'white', border: '1.5px solid #f97316' }}
              className="w-full rounded-2xl py-4 text-base transition-all duration-300 shadow-sm text-left px-6 flex items-center justify-between"
            >
              <span>Book a Ride</span>
              <span>→</span>
            </button>

            <button
              onClick={() => navigate('/offering')}
              onMouseEnter={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white'; e.currentTarget.style.border='1.5px solid #f97316' }}
              onMouseLeave={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316'; e.currentTarget.style.border='1.5px solid #f97316' }}
              style={{ background: 'white', color: '#f97316', border: '1.5px solid #f97316' }}
              className="w-full rounded-2xl py-4 text-base transition-all duration-300 shadow-sm text-left px-6 flex items-center justify-between"
            >
              <span>Offer a Ride</span>
              <span>→</span>
            </button>
          </div>

          
          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(16px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>
        </div>
      )}

    </div>
  )
}



