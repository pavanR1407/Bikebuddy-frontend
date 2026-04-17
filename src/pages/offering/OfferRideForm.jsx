import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8080/api/riders'

// ── Onboarding — first time rider registration ──
function RiderOnboarding({ phone, name, onComplete }) {
  const [vehicleType, setVehicleType]   = useState('')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [docType, setDocType]           = useState('') // 'aadhaar' | 'licence'
  const [docPhoto, setDocPhoto]         = useState(null)
  const [saving, setSaving]             = useState(false)
  const [error, setError]               = useState('')
  const fileRef = useRef(null)

  const handleDoc = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setDocPhoto(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!vehicleType) { setError('Please select a vehicle type.'); return }
    if (!vehicleNumber.trim()) { setError('Please enter your vehicle number.'); return }
    if (!docType) { setError('Please select a document type.'); return }
    if (!docPhoto) { setError('Please upload your document photo.'); return }

    setSaving(true); setError('')
    try {
      const res = await fetch(`${API}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPhone: phone, userName: name,
          vehicleType, vehicleNumber,
          documentPhoto: docPhoto,
        }),
      })
      if (res.ok) onComplete({ vehicleType, vehicleNumber })
      else { const d = await res.json(); setError(d.message || 'Registration failed.') }
    } catch { setError('Cannot connect to server.') }
    setSaving(false)
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl text-gray-900">Become a Rider</h1>
          <p className="text-gray-500 text-sm mt-2">
            Complete your rider profile to start offering rides on BikeBuddy.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-orange-50 rounded-3xl p-8 shadow-sm flex flex-col gap-5">

          {/* Vehicle type */}
          <div>
            <label className="text-xs text-gray-500 uppercase tracking-widest mb-2 block">Vehicle Type</label>
            <div className="flex gap-3">
              {['bike'].map(v => (
                <button key={v} type="button"
                  onClick={() => setVehicleType(v)}
                  style={vehicleType === v
                    ? { background: '#f97316', color: 'white' }
                    : { background: 'white', color: '#374151', border: '1.5px solid #e5e7eb' }}
                  className="flex-1 py-3 rounded-xl text-sm capitalize transition">
                  {v === 'bike' ? ' Bike' : ' Bike'}
                </button>
              ))}
            </div>
          </div>

          {/* Vehicle number — shown after type selected */}
          {vehicleType && (
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-widest mb-1 block">
                Vehicle Number
              </label>
              <input
                value={vehicleNumber}
                onChange={e => setVehicleNumber(e.target.value.toUpperCase())}
                placeholder="e.g. TN 09 AB 1234"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-white"
              />
            </div>
          )}

          {/* Document type */}
          <div>
            <label className="text-xs text-gray-500 uppercase tracking-widest mb-2 block">
              Upload Document
            </label>
            <div className="flex gap-3 mb-3">
              {[
                { value: 'aadhaar', label: 'Aadhaar Card' },
                { value: 'licence', label: 'Driving Licence' },
              ].map(d => (
                <button key={d.value} type="button"
                  onClick={() => setDocType(d.value)}
                  style={docType === d.value
                    ? { background: '#f97316', color: 'white' }
                    : { background: 'white', color: '#374151', border: '1.5px solid #e5e7eb' }}
                  className="flex-1 py-2.5 rounded-xl text-xs transition">
                  {d.label}
                </button>
              ))}
            </div>

            {docType && (
              <div>
                {docPhoto ? (
                  <div className="relative">
                    <img src={docPhoto} alt="document"
                      className="w-full h-36 object-cover rounded-xl border border-orange-200" />
                    <button type="button" onClick={() => setDocPhoto(null)}
                      className="absolute top-2 right-2 bg-white rounded-full px-2 py-1 text-xs"
                      style={{ color: '#ef4444' }}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => fileRef.current.click()}
                    className="w-full border-2 border-dashed border-orange-200 rounded-xl py-6 text-sm text-gray-400 hover:border-orange-400 transition">
                    Click to upload {docType === 'aadhaar' ? 'Aadhaar' : 'Licence'} photo
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleDoc} />
              </div>
            )}
          </div>

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button type="submit" disabled={saving}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="py-3 rounded-xl text-sm transition disabled:opacity-50">
            {saving ? 'Registering...' : 'Complete Registration →'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Rider Dashboard ──
function RiderDashboard({ phone, name, vehicleType, vehicleNumber }) {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API}/history/${phone}`)
      .then(r => r.json())
      .then(data => setHistory(Array.isArray(data) ? data : []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false))
  }, [phone])

  const activeRides    = history.filter(r => r.status === 'active')
  const completedRides = history.filter(r => r.status === 'completed' || r.status === 'cancelled')

  const stats = [
    { label: 'Total Rides Offered', value: history.length || '0',   color: '#f97316' },
    { label: 'Active Rides',        value: activeRides.length || '0', color: '#3b82f6' },
    { label: 'Completed',           value: completedRides.length || '0', color: '#22c55e' },
    { label: 'Vehicle',             value: vehicleType || '—',       color: '#a855f7' },
  ]

  return (
    <div className="p-6 md:p-8 w-full">
      <div className="mb-8">
        <h1 className="text-2xl text-gray-900">
          {name ? `Welcome, ${name}` : 'Rider Dashboard'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Manage your ride offers and track your earnings.
        </p>
      </div>

      {/* Stats */}
      <section className="mb-8">
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
              <p className="text-2xl text-gray-900 capitalize">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Vehicle info */}
      <section className="mb-8">
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Your Vehicle</h2>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <span className="text-4xl">{'🏍️'}</span>
          <div>
            <p className="text-sm text-gray-900 capitalize">{vehicleType}</p>
            <p className="text-xs text-gray-500 mt-0.5">{vehicleNumber}</p>
          </div>
        </div>
      </section>

      {/* Quick offer */}
      <section className="mb-8">
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Quick Offer</h2>
        <div className="bg-orange-50 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-orange-100">
          <div>
            <p className="text-gray-900 text-base">Ready to offer a ride?</p>
            <p className="text-gray-500 text-sm mt-1">
              Post your route and let co-riders join you on your journey.
            </p>
          </div>
          <button
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="px-6 py-3 rounded-xl text-sm transition shrink-0">
            Post a Ride →
          </button>
        </div>
      </section>

      {/* Recent activity */}
      <section>
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Recent Activity</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          {loading ? (
            <div className="px-5 py-6 text-sm text-gray-400">Loading...</div>
          ) : history.length > 0 ? (
            history.slice(0, 5).map((r, i) => (
              <div key={i} className="flex items-start gap-4 px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                <div>
                  <p className="text-sm text-gray-700">
                    Ride from <span className="text-orange-500">{r.fromAddress?.split(',')[0]}</span>
                    {' → '}
                    <span className="text-gray-700">{r.toAddress?.split(',')[0]}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {r.availableSeats} seat{r.availableSeats > 1 ? 's' : ''} · ₹{r.farePerSeat}/seat · {r.status}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <>
              <div className="flex items-start gap-4 px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                <p className="text-sm text-gray-700">You're registered as a rider on BikeBuddy.</p>
              </div>
              <div className="flex items-start gap-4 px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                <p className="text-sm text-gray-700">Post your first ride offer to start earning.</p>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default function OfferRideForm() {
  const phone    = localStorage.getItem('bb_phone') || ''
  const name     = localStorage.getItem('bb_name')  || ''
  const navigate = useNavigate()

  const [checking, setChecking]     = useState(true)
  const [registered, setRegistered] = useState(false)

  useEffect(() => {
    if (!phone) { setChecking(false); return }
    fetch(`${API}/check/${phone}`)
      .then(r => r.json())
      .then(data => {
        if (data.registered) {
          navigate('/offering/dashboard', { replace: true })
        } else {
          setRegistered(false)
          setChecking(false)
        }
      })
      .catch(() => setChecking(false))
  }, [phone, navigate])

  if (checking) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading...</p>
      </div>
    )
  }

  return (
    <RiderOnboarding
      phone={phone}
      name={name}
      onComplete={() => navigate('/offering/dashboard', { replace: true })}
    />
  )
}

