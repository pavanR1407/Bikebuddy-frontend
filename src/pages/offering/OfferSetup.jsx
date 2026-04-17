import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const PROFILE_API = 'http://localhost:8080/api/profile'
const RIDER_API   = 'http://localhost:8080/api/riders'

export default function OfferSetup() {
  const navigate = useNavigate()
  const phone    = localStorage.getItem('bb_phone') || ''
  const name     = localStorage.getItem('bb_name')  || ''

  const [riderId, setRiderId]         = useState('')
  const [vehicleType, setVehicleType] = useState('')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [error, setError]             = useState('')
  const [saving, setSaving]           = useState(false)

  useEffect(() => {
    if (!phone) { navigate('/book-ride', { replace: true }); return }
    fetch(`${PROFILE_API}/${phone}/init-offering`, { method: 'POST' })
      .then(r => r.json())
      .then(data => {
        localStorage.setItem('bb_rider_id', data.riderUserId || '')
        setRiderId(data.riderUserId || '')
        if (!data.isNew) {
          // Returning offering user — skip setup
          navigate('/offering/dashboard', { replace: true })
        }
      })
      .catch(() => navigate('/offering/dashboard', { replace: true }))
  }, [phone])

  const handleContinue = async () => {
    if (!vehicleType) { setError('Please select your vehicle type.'); return }
    if (!vehicleNumber.trim()) { setError('Please enter your vehicle number.'); return }
    setSaving(true); setError('')
    try {
      // Save vehicle details to rider record
      await fetch(`${RIDER_API}/${phone}/vehicle`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleType, vehicleNumber }),
      })
      navigate('/offering/dashboard', { replace: true })
    } catch {
      setError('Cannot connect to server. Please try again.')
    }
    setSaving(false)
  }

  if (!riderId) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm animate-pulse">Setting up your rider account...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🚗</span>
          </div>
          <h1 className="text-2xl text-gray-900">
            Welcome, <span className="text-orange-500">{name}</span>
          </h1>
          <p className="text-gray-500 text-sm mt-2">Complete your rider profile to start offering rides.</p>
        </div>

        <div className="bg-orange-50 rounded-3xl p-8 shadow-sm flex flex-col gap-6">

          {/* Rider ID */}
          <div className="bg-white rounded-2xl px-4 py-3 flex items-center gap-3 border border-orange-100">
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs shrink-0">
              RID
            </div>
            <div>
              <p className="text-xs text-gray-400">Your Rider ID</p>
              <p className="text-sm text-orange-500 font-mono">{riderId}</p>
            </div>
          </div>

          {/* Vehicle type */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-3">Vehicle Type</p>
            <div className="flex gap-3">
              {[
                { value: 'bike', label: '🏍️  Bike' },
                ].map(v => (
                <button key={v.value} type="button" onClick={() => setVehicleType(v.value)}
                  style={vehicleType === v.value
                    ? { background: '#f97316', color: 'white' }
                    : { background: 'white', color: '#374151', border: '1.5px solid #e5e7eb' }}
                  className="flex-1 py-3 rounded-xl text-sm transition">
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vehicle number */}
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-2">Vehicle Number</p>
            <input
              value={vehicleNumber}
              onChange={e => setVehicleNumber(e.target.value.toUpperCase())}
              placeholder="e.g. TN 09 AB 1234"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-white font-mono tracking-wider"
            />
          </div>

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button onClick={handleContinue} disabled={saving}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="w-full py-3 rounded-xl text-sm transition disabled:opacity-50">
            {saving ? 'Saving...' : 'Go to Dashboard →'}
          </button>

          <button onClick={() => navigate('/offering/dashboard', { replace: true })}
            className="text-xs text-gray-400 hover:text-orange-500 transition text-center">
            Skip for now
          </button>
        </div>
      </div>
    </div>
  )
}

