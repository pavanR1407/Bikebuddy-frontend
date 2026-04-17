import { useState, useRef, useEffect } from 'react'

const NOMINATIM = 'https://nominatim.openstreetmap.org'
const OSRM      = 'https://router.project-osrm.org/route/v1/driving'
const API       = 'http://localhost:8080/api/riders'

// Same fare algorithm as cost estimator
function calculateFare(km) {
  if (km <= 30) return Math.round(km * 2)
  return Math.round(30 * 2 + (km - 30) * 1.5)
}

async function geocode(q) {
  const coordMatch = q.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/)
  if (coordMatch) return { lat: parseFloat(coordMatch[1]), lng: parseFloat(coordMatch[2]), display: q }
  const res  = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in&accept-language=en`)
  const data = await res.json()
  if (!data.length) throw new Error('Location not found: ' + q)
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), display: data[0].display_name }
}

async function getDistance(fLat, fLng, tLat, tLng) {
  const res  = await fetch(`${OSRM}/${fLng},${fLat};${tLng},${tLat}?overview=false`)
  const data = await res.json()
  if (data.code !== 'Ok') throw new Error('Could not calculate distance.')
  return {
    km:  data.routes[0].distance / 1000,
    min: Math.round(data.routes[0].duration / 60),
  }
}

function AutoInput({ label, value, onChange }) {
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  const t = useRef(null)

  const onType = async (v) => {
    onChange(v)
    clearTimeout(t.current)
    if (v.length < 3) { setList([]); return }
    t.current = setTimeout(async () => {
      const res  = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(v)}&format=json&limit=5&countrycodes=in&accept-language=en`)
      const data = await res.json()
      setList(data); setOpen(true)
    }, 400)
  }

  return (
    <div className="relative">
      <label className="block text-xs text-gray-500 mb-1 uppercase tracking-widest">{label}</label>
      <input value={value} onChange={e => onType(e.target.value)}
        onFocus={() => list.length && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        placeholder={`Enter ${label.toLowerCase()}`}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-white"
        required />
      {open && list.length > 0 && (
        <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded-xl shadow-lg mt-1 max-h-48 overflow-y-auto">
          {list.map((s, i) => (
            <li key={i} onMouseDown={() => { onChange(s.display_name); setOpen(false) }}
              className="px-4 py-2.5 text-xs text-gray-700 hover:bg-orange-50 cursor-pointer border-b border-gray-50 last:border-0">
              {s.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function PostRide() {
  const phone = localStorage.getItem('bb_phone') || ''
  const name  = localStorage.getItem('bb_name')  || ''

  const [from, setFrom]           = useState('')
  const [to, setTo]               = useState('')
  const [seats, setSeats]         = useState(1)
  const [fare, setFare]           = useState('')
  const [departure, setDeparture] = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const [success, setSuccess]     = useState(false)

  // Auto-calculated estimate
  const [estimating, setEstimating]   = useState(false)
  const [estimate, setEstimate]       = useState(null) // { km, min, fare }
  const [geoData, setGeoData]         = useState(null)
  const estimateTimer = useRef(null)

  // Auto-calculate when both fields have enough text
  useEffect(() => {
    clearTimeout(estimateTimer.current)
    if (from.length < 5 || to.length < 5) { setEstimate(null); return }
    estimateTimer.current = setTimeout(async () => {
      setEstimating(true)
      try {
        const fromGeo = await geocode(from)
        const toGeo   = await geocode(to)
        const { km, min } = await getDistance(fromGeo.lat, fromGeo.lng, toGeo.lat, toGeo.lng)
        const estimatedFare = calculateFare(km)
        setGeoData({ from: fromGeo, to: toGeo })
        setEstimate({ km: km.toFixed(2), min, fare: estimatedFare })
        setFare(String(estimatedFare)) // pre-fill fare
      } catch { setEstimate(null) }
      setEstimating(false)
    }, 800)
  }, [from, to])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      // Use cached geoData if available, else geocode again
      const fromGeo = geoData?.from || await geocode(from)
      const toGeo   = geoData?.to   || await geocode(to)

      const res = await fetch(`${API}/post`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPhone:      phone,
          userName:       name,
          fromAddress:    fromGeo.display,
          toAddress:      toGeo.display,
          fromLat:        fromGeo.lat,
          fromLng:        fromGeo.lng,
          toLat:          toGeo.lat,
          toLng:          toGeo.lng,
          availableSeats: seats,
          farePerSeat:    estimate ? estimate.fare : 0,
          departureTime:  departure,
          distanceKm:     estimate ? parseFloat(estimate.km) : 0,
          durationMin:    estimate ? estimate.min : 0,
        }),
      })
      if (res.ok) setSuccess(true)
      else { const d = await res.json(); setError(d.message || 'Failed to post ride.') }
    } catch (err) { setError(err.message) }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-96 gap-4">
        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-12 h-12">
            <circle cx="50" cy="50" r="44" fill="none" stroke="#f97316" strokeWidth="5" />
            <polyline points="28,52 44,68 72,36" fill="none" stroke="#f97316" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="text-xl text-gray-900">Ride Posted!</h2>
        <p className="text-gray-500 text-sm text-center max-w-sm">
          Your ride offer is now live. Riders on the same route will be able to find and request your ride.
        </p>
        <button onClick={() => { setSuccess(false); setEstimate(null); setFrom(''); setTo(''); setFare(''); setDeparture('') }}
          onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
          onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
          style={{ background: '#f97316', color: 'white' }}
          className="px-8 py-3 rounded-xl text-sm transition mt-2">
          Post Another Ride
        </button>
      </div>
    )
  }

  return (
    <div className="p-6 md:p-8 w-full max-w-lg">
      <h1 className="text-xl text-gray-900 mb-1">Post a Ride</h1>
      <p className="text-gray-500 text-xs mb-6">
        Enter your route — fare is auto-calculated based on distance.
      </p>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4">
        <AutoInput label="From (Pickup)" value={from} onChange={setFrom} />
        <AutoInput label="To (Drop)"     value={to}   onChange={setTo} />

        {/* Auto fare estimate */}
        {estimating && (
          <div className="flex items-center gap-2 text-orange-500 text-xs">
            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            Calculating distance and fare...
          </div>
        )}

        {estimate && !estimating && (
          <div className="bg-orange-50 rounded-xl p-4 border border-orange-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400 mb-1">Estimated Route</p>
              <p className="text-sm text-gray-700">{estimate.km} km · {estimate.min} min</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 mb-1">Suggested Fare</p>
              <p className="text-xl text-orange-500">₹{estimate.fare}</p>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs text-gray-500 mb-1 uppercase tracking-widest">Available Seats</label>
          <div className="flex gap-2">
            {[1, 2, 3].map(n => (
              <button key={n} type="button" onClick={() => setSeats(n)}
                style={seats === n ? { background: '#f97316', color: 'white' } : { background: 'white', color: '#374151', border: '1.5px solid #e5e7eb' }}
                className="flex-1 py-2.5 rounded-xl text-sm transition">
                {n} seat{n > 1 ? 's' : ''}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1 uppercase tracking-widest">Departure Time</label>
          <input type="datetime-local" value={departure} onChange={e => setDeparture(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-white"
            required />
        </div>

        {error && <p className="text-red-500 text-xs">{error}</p>}

        <button type="submit" disabled={loading}
          onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
          onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
          style={{ background: '#f97316', color: 'white' }}
          className="py-3 rounded-xl text-sm transition disabled:opacity-50">
          {loading ? 'Posting...' : 'Post Ride →'}
        </button>
      </form>
    </div>
  )
}
