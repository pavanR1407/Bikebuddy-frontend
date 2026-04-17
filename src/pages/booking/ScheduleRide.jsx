import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const OSRM      = 'https://router.project-osrm.org/route/v1/driving'
const NOMINATIM = 'https://nominatim.openstreetmap.org'
const API       = 'http://localhost:8080/api/rides'
const COLORS    = ['#f97316', '#3b82f6', '#22c55e', '#a855f7']

function calculateFare(km) {
  if (km <= 30) return Math.round(km * 2)
  return Math.round(30 * 2 + (km - 30) * 1.5)
}

async function geocode(q) {
  const coordMatch = q.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/)
  if (coordMatch) return { lat: parseFloat(coordMatch[1]), lng: parseFloat(coordMatch[2]), display: q }
  const r = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in`)
  const d = await r.json()
  if (!d.length) throw new Error('Location not found: ' + q)
  return { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon), display: d[0].display_name }
}

async function suggest(q) {
  if (q.length < 3) return []
  const r = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&limit=5&countrycodes=in`)
  return await r.json()
}

async function getRoutes(fLat, fLng, tLat, tLng) {
  const r = await fetch(`${OSRM}/${fLng},${fLat};${tLng},${tLat}?alternatives=true&geometries=geojson&overview=full`)
  const d = await r.json()
  if (d.code !== 'Ok') throw new Error('Routing failed')
  return d.routes.map((r, i) => ({
    index: i, color: COLORS[i] || '#888',
    distanceKm: (r.distance / 1000).toFixed(2),
    durationMin: Math.round(r.duration / 60),
    summary: r.legs[0]?.summary || `Route ${i + 1}`,
    coords: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
  }))
}

function AutoInput({ label, value, onChange }) {
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  const t = useRef(null)

  const onType = (v) => {
    onChange(v)
    clearTimeout(t.current)
    t.current = setTimeout(async () => { setList(await suggest(v)); setOpen(true) }, 400)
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

// Min date = today, formatted as YYYY-MM-DD for input[type=date]
function todayStr() {
  return new Date().toISOString().split('T')[0]
}

export default function ScheduleRide() {
  const navigate = useNavigate()

  const [pickup, setPickup]     = useState('')
  const [drop, setDrop]         = useState('')
  const [date, setDate]         = useState('')
  const [time, setTime]         = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [routes, setRoutes]     = useState([])
  const [selected, setSelected] = useState(null)
  const [geoData, setGeoData]   = useState(null)
  const [saved, setSaved]       = useState(false)

  const mapRef  = useRef(null)
  const mapInst = useRef(null)
  const layers  = useRef([])

  useEffect(() => {
    if (mapInst.current) return
    const map = L.map(mapRef.current, { zoomControl: true })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map)
    map.setView([13.0698, 80.2566], 13)
    mapInst.current = map
  }, [])

  useEffect(() => {
    if (!mapInst.current || !routes.length) return
    layers.current.forEach(l => l.remove())
    layers.current = []
    routes.forEach(r => {
      layers.current.push(L.polyline(r.coords, {
        color: r.color,
        weight: r.index === selected ? 6 : 3,
        opacity: r.index === selected ? 1 : 0.4,
        dashArray: r.index === selected ? null : '8,6',
      }).addTo(mapInst.current))
    })
    if (geoData) {
      const mk = (c) => L.divIcon({
        className: '',
        html: `<div style="width:14px;height:14px;background:${c};border:2.5px solid white;border-radius:50%;box-shadow:0 0 6px ${c}"></div>`,
        iconAnchor: [7, 7],
      })
      layers.current.push(
        L.marker([geoData.from.lat, geoData.from.lng], { icon: mk('#f97316') }).addTo(mapInst.current),
        L.marker([geoData.to.lat,   geoData.to.lng],   { icon: mk('#ef4444') }).addTo(mapInst.current)
      )
      mapInst.current.fitBounds(
        L.polyline(routes[selected ?? 0].coords).getBounds(),
        { padding: [40, 40] }
      )
    }
  }, [routes, selected, geoData])

  const findRoutes = async (e) => {
    e.preventDefault()
    setError(''); setRoutes([]); setSelected(null); setSaved(false); setLoading(true)
    try {
      const from = await geocode(pickup)
      const to   = await geocode(drop)
      setGeoData({ from, to })
      const r = await getRoutes(from.lat, from.lng, to.lat, to.lng)
      setRoutes(r); setSelected(0)
    } catch (err) { setError(err.message) }
    setLoading(false)
  }

  const confirm = async () => {
    if (selected === null || !geoData) return
    const r = routes[selected]
    const scheduledAt = `${date}T${time}:00`
    try {
      await fetch(`${API}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPhone:     localStorage.getItem('bb_phone') || '',
          userName:      localStorage.getItem('bb_name')  || '',
          pickupAddress: geoData.from.display,
          dropAddress:   geoData.to.display,
          pickupLat:     geoData.from.lat,
          pickupLng:     geoData.from.lng,
          dropLat:       geoData.to.lat,
          dropLng:       geoData.to.lng,
          distanceKm:    parseFloat(r.distanceKm),
          durationMin:   r.durationMin,
          routeSummary:  r.summary,
          scheduledAt,
          status:        'scheduled',
        }),
      })
      setSaved(true)
      setTimeout(() => navigate('/booking/my-rides'), 900)
    } catch { setError('Failed to schedule ride. Please try again.') }
  }

  const estimatedFare = selected !== null && routes[selected]
    ? calculateFare(parseFloat(routes[selected].distanceKm))
    : null

  // Validate: date must be today or future, time must be future if today
  const isDateTimeValid = () => {
    if (!date || !time) return false
    const chosen = new Date(`${date}T${time}`)
    return chosen > new Date()
  }

  return (
    <div className="p-6 flex flex-col gap-6 w-full">

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-5 max-w-2xl">
        <div>
          <h1 className="text-xl text-gray-900">Schedule a Ride</h1>
          <p className="text-gray-500 text-xs mt-1">Plan ahead — pick your route, date and time.</p>
        </div>

        <form onSubmit={findRoutes} className="flex flex-col gap-4">
          <AutoInput label="Pickup Location" value={pickup} onChange={setPickup} />
          <AutoInput label="Drop Location"   value={drop}   onChange={setDrop} />

          {/* Date + Time row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-widest">Date</label>
              <input
                type="date"
                value={date}
                min={todayStr()}
                onChange={e => setDate(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1 uppercase tracking-widest">Time</label>
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-300 bg-white"
                required
              />
            </div>
          </div>

          {date && time && !isDateTimeValid() && (
            <p className="text-red-500 text-xs">Please select a future date and time.</p>
          )}

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button type="submit" disabled={loading || !isDateTimeValid()}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="py-3 rounded-xl text-sm transition disabled:opacity-40">
            {loading ? 'Finding routes...' : 'Find Routes →'}
          </button>
        </form>

        {/* Route selection */}
        {routes.length > 0 && (
          <div className="flex flex-col gap-3 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-400 uppercase tracking-widest">Select Route</p>

            {routes.map(r => (
              <button key={r.index} onClick={() => setSelected(r.index)}
                className="text-left border rounded-xl px-4 py-3 text-sm transition"
                style={{
                  borderColor: r.index === selected ? r.color : '#e5e7eb',
                  background:  r.index === selected ? r.color + '18' : 'white',
                  color: '#374151',
                }}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: r.color, display: 'inline-block' }} />
                  Route {r.index + 1} · {r.distanceKm} km · {r.durationMin} min
                  {r.index === 0 && <span className="ml-1 text-xs bg-orange-100 text-orange-600 px-1.5 rounded">Fastest</span>}
                  <span className="ml-auto text-xs" style={{ color: r.index === selected ? r.color : '#9ca3af' }}>
                    Est. ₹{calculateFare(parseFloat(r.distanceKm))}
                  </span>
                </div>
              </button>
            ))}

            {/* Fare + schedule summary */}
            {estimatedFare !== null && (
              <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-3 flex items-center justify-between"
                style={{ animation: 'fadeIn 0.3s ease' }}>
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs text-gray-400 uppercase tracking-widest">Estimated Fare</p>
                  <p className="text-xs text-gray-500">
                    {routes[selected].distanceKm} km · {routes[selected].durationMin} min
                  </p>
                  <p className="text-xs text-orange-500 mt-1">
                    🗓 {new Date(`${date}T${time}`).toLocaleString('en-IN', {
                      weekday: 'short', day: 'numeric', month: 'short',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                </div>
                <p className="text-2xl text-orange-500">₹{estimatedFare}</p>
              </div>
            )}

            {!saved ? (
              <button onClick={confirm}
                onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                style={{ background: '#f97316', color: 'white' }}
                className="py-3 rounded-xl text-sm transition">
                Confirm Schedule →
              </button>
            ) : (
              <p className="text-xs text-green-600">✓ Ride scheduled! Redirecting to My Rides...</p>
            )}
          </div>
        )}
      </div>

      {/* Map */}
      <div
        ref={mapRef}
        className="w-full rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        style={{ height: '500px' }}
      />

      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(4px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  )
}
