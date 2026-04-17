import { useState, useRef } from 'react'

const NOMINATIM = 'https://nominatim.openstreetmap.org'
const OSRM      = 'https://router.project-osrm.org/route/v1/driving'

function calculateFare(km) {
  if (km <= 30) return Math.round(km * 2)
  return Math.round(30 * 2 + (km - 30) * 1.5)
}

async function geocode(q) {
  const coordMatch = q.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/)
  if (coordMatch) return { lat: parseFloat(coordMatch[1]), lng: parseFloat(coordMatch[2]) }
  const res  = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in&accept-language=en`)
  const data = await res.json()
  if (!data.length) throw new Error('Location not found: ' + q)
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
}

async function getDistance(fLat, fLng, tLat, tLng) {
  const res  = await fetch(`${OSRM}/${fLng},${fLat};${tLng},${tLat}?overview=false`)
  const data = await res.json()
  if (data.code !== 'Ok') throw new Error('Could not calculate route distance.')
  return data.routes[0].distance / 1000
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

export default function RideCostEstimator() {
  const [pickup, setPickup] = useState('')
  const [drop, setDrop]     = useState('')
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [errMsg, setErrMsg] = useState('')

  const calculate = async (e) => {
    e.preventDefault()
    setStatus('calculating'); setResult(null); setErrMsg('')
    try {
      const from = await geocode(pickup)
      const to   = await geocode(drop)
      const km   = await getDistance(from.lat, from.lng, to.lat, to.lng)
      setResult({ km: km.toFixed(2), fare: calculateFare(km) })
      setStatus('done')
    } catch (err) {
      setErrMsg(err.message); setStatus('error')
    }
  }

  return (
    <div className="p-6 md:p-8 w-full">

      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl text-gray-900 mb-1">Ride Cost Estimator</h1>
        <p className="text-gray-500 text-sm">Know your fare before you ride.</p>
      </div>

      {/* Two column layout on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Left column — about + form */}
        <div className="flex flex-col gap-6">

          {/* About */}
          <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
            <h2 className="text-base text-gray-900 mb-3">What is this?</h2>
            <p className="text-sm text-gray-600 leading-relaxed mb-3">
              The Ride Cost Estimator helps you find out how much your shared ride will cost before you book.
              Enter your pickup and drop locations and we'll calculate the fare based on the actual road distance.
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              No hidden charges. No surprises. Just a clear, upfront estimate so you can plan your commute with confidence.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={calculate} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4">
            <AutoInput label="Pickup Location" value={pickup} onChange={setPickup} />
            <AutoInput label="Drop Location"   value={drop}   onChange={setDrop} />

            <button type="submit" disabled={status === 'calculating'}
              onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
              onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
              style={{ background: '#f97316', color: 'white' }}
              className="py-3 rounded-xl text-sm transition disabled:opacity-50">
              Calculate Ride Fare →
            </button>
          </form>

          {/* Calculating */}
          {status === 'calculating' && (
            <div className="flex items-center gap-2 text-orange-500 text-sm">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              Calculating fare...
            </div>
          )}

          {status === 'error' && <p className="text-red-500 text-sm">{errMsg}</p>}

          {/* Result */}
          {status === 'done' && result && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6"
              style={{ animation: 'fadeIn 0.4s ease' }}>
              <p className="text-xs text-gray-400 uppercase tracking-widest mb-4">Fare Estimate</p>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">Distance</span>
                <span className="text-sm text-gray-900">{result.km} km</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className="text-sm text-gray-500">Estimated Fare</span>
                <span className="text-2xl text-orange-500">₹{result.fare}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right column — how it works + tips */}
        <div className="flex flex-col gap-6">

          {/* How pricing works */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-base text-gray-900 mb-4">How Pricing Works</h2>
            <div className="flex flex-col gap-3">
              {[
                { icon: '📍', title: 'Distance-based', desc: 'Fare is calculated on the actual road distance between your pickup and drop points.' },
                { icon: '⚖️', title: 'Fair & transparent', desc: 'A simple slab rate — the shorter the ride, the lower the per-km cost.' },
                { icon: '🤝', title: 'Shared cost', desc: 'The fare shown is your share. The vehicle owner earns a fair amount for the ride.' },
                { icon: '🚫', title: 'No surge pricing', desc: 'Fares stay consistent regardless of time, demand, or weather.' },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <div>
                    <p className="text-sm text-gray-800">{item.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-base text-gray-900 mb-4">Tips for Riders</h2>
            <ul className="flex flex-col gap-3">
              {[
                'Enter the full address for more accurate distance calculation.',
                'Longer routes cost less per km — great for daily office commutes.',
                'Use the estimator before booking to plan your daily travel budget.',
                'Sharing a ride with more people reduces your individual fare further.',
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

        </div>
      </div>

      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  )
}


