import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8080/api/profile'

export default function BookingSetup() {
  const navigate = useNavigate()
  const phone    = localStorage.getItem('bb_phone') || ''
  const name     = localStorage.getItem('bb_name')  || ''

  const [vehicle, setVehicle]   = useState('')
  const [saving, setSaving]     = useState(false)
  const [bookingId, setBookingId] = useState('')

  useEffect(() => {
    if (!phone) { navigate('/book-ride', { replace: true }); return }
    // Call init-booking — get ID and check if truly new
    fetch(`${API}/${phone}/init-booking`, { method: 'POST' })
      .then(r => r.json())
      .then(data => {
        localStorage.setItem('bb_booking_id', data.bookingUserId || '')
        setBookingId(data.bookingUserId || '')
        if (!data.isNew) {
          // Returning booking user — skip setup
          navigate('/booking/dashboard', { replace: true })
        }
        // Pre-fill vehicle if already set
        if (data.preferredVehicle) setVehicle(data.preferredVehicle)
      })
      .catch(() => navigate('/booking/dashboard', { replace: true }))
  }, [phone])

  const handleContinue = async () => {
    setSaving(true)
    if (vehicle) {
      await fetch(`${API}/${phone}/vehicle`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferredVehicle: vehicle }),
      }).catch(() => {})
      localStorage.setItem('bb_vehicle', vehicle)
    }
    setSaving(false)
    navigate('/booking/dashboard', { replace: true })
  }

  if (!bookingId) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm animate-pulse">Setting up your account...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🏍️</span>
          </div>
          <h1 className="text-2xl text-gray-900">
            Welcome, <span className="text-orange-500">{name}</span>
          </h1>
          <p className="text-gray-500 text-sm mt-2">Let's set up your booking profile — takes 10 seconds.</p>
        </div>

        <div className="bg-orange-50 rounded-3xl p-8 shadow-sm flex flex-col gap-6">

          {/* Booking ID */}
          <div className="bg-white rounded-2xl px-4 py-3 flex items-center gap-3 border border-orange-100">
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs shrink-0">
              ID
            </div>
            <div>
              <p className="text-xs text-gray-400">Your Booking ID</p>
              <p className="text-sm text-orange-500 font-mono">{bookingId}</p>
            </div>
          </div>

          {/* Preferred vehicle */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Preferred Vehicle</p>
            <div className="flex gap-3">
              {[
                { value: 'bike', label: '🏍️  Bike' },
                { value: 'both', label: '🏍️  Both' },
              ].map(v => (
                <button key={v.value} type="button" onClick={() => setVehicle(v.value)}
                  style={vehicle === v.value
                    ? { background: '#f97316', color: 'white' }
                    : { background: 'white', color: '#374151', border: '1.5px solid #e5e7eb' }}
                  className="flex-1 py-3 rounded-xl text-xs transition">
                  {v.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">You can change this anytime in your profile.</p>
          </div>

          <button onClick={handleContinue} disabled={saving}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="w-full py-3 rounded-xl text-sm transition disabled:opacity-50">
            {saving ? 'Saving...' : 'Go to Dashboard →'}
          </button>

          <button onClick={() => navigate('/booking/dashboard', { replace: true })}
            className="text-xs text-gray-400 hover:text-orange-500 transition text-center">
            Skip for now
          </button>
        </div>
      </div>
    </div>
  )
}

