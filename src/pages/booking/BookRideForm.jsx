import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const OSRM      = 'https://router.project-osrm.org/route/v1/driving'
const NOMINATIM = 'https://nominatim.openstreetmap.org'
const API       = 'http://localhost:8080/api/rides'
const COLORS    = ['#f97316', '#3b82f6', '#22c55e', '#a855f7']

async function geocode(q) {
  // If input looks like coordinates (e.g. "13.0827, 80.2707"), use directly
  const coordMatch = q.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/)
  if (coordMatch) {
    return { lat: parseFloat(coordMatch[1]), lng: parseFloat(coordMatch[2]), display: q }
  }
  const r = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=in&accept-language=en`)
  const d = await r.json()
  if (!d.length) throw new Error('Location not found: ' + q)
  return { lat: parseFloat(d[0].lat), lng: parseFloat(d[0].lon), display: d[0].display_name }
}

async function suggest(q) {
  if (q.length < 3) return []
  const r = await fetch(`${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=json&limit=5&countrycodes=in&accept-language=en`)
  return await r.json()
}

async function reverseGeocode(lat, lng) {
  // Use Nominatim with zoom=18 for street-level accuracy
  const res  = await fetch(
    `${NOMINATIM}/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en&zoom=18&addressdetails=1`,
    { headers: { 'Accept-Language': 'en' } }
  )
  const data = await res.json()
  // Build a clean short address: road + suburb + city
  if (data.address) {
    const a = data.address
    const parts = [
      a.road || a.pedestrian || a.footway,
      a.suburb || a.neighbourhood || a.quarter,
      a.city || a.town || a.village || a.county,
    ].filter(Boolean)
    if (parts.length) return parts.join(', ')
  }
  return data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`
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

export default function BookRideForm() {
  const navigate = useNavigate()
  const [pickup, setPickup]     = useState('')
  const [drop, setDrop]         = useState('')
  const [locating, setLocating] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [routes, setRoutes]     = useState([])
  const [selected, setSelected] = useState(null)
  const [saved, setSaved]       = useState(false)
  const [geoData, setGeoData]   = useState(null)

  const mapRef   = useRef(null)
  const mapInst  = useRef(null)
  const layers   = useRef([])

  // Init map — no auto-location on load
  useEffect(() => {
    if (mapInst.current) return
    const map = L.map(mapRef.current, { zoomControl: true })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map)
    map.setView([13.0698, 80.2566], 13)
    mapInst.current = map
  }, [])

  // Redraw routes
  useEffect(() => {
    if (!mapInst.current || !routes.length) return
    layers.current.forEach(l => l.remove()); layers.current = []
    routes.forEach(r => {
      layers.current.push(L.polyline(r.coords, {
        color: r.color, weight: r.index === selected ? 6 : 3,
        opacity: r.index === selected ? 1 : 0.4,
        dashArray: r.index === selected ? null : '8,6',
      }).addTo(mapInst.current))
    })
    if (geoData) {
      const mk = (c) => L.divIcon({ className: '', html: `<div style="width:14px;height:14px;background:${c};border:2.5px solid white;border-radius:50%;box-shadow:0 0 6px ${c}"></div>`, iconAnchor: [7, 7] })
      layers.current.push(
        L.marker([geoData.from.lat, geoData.from.lng], { icon: mk('#f97316') }).addTo(mapInst.current),
        L.marker([geoData.to.lat,   geoData.to.lng],   { icon: mk('#ef4444') }).addTo(mapInst.current)
      )
      mapInst.current.fitBounds(L.polyline(routes[selected ?? 0].coords).getBounds(), { padding: [40, 40] })
    }
  }, [routes, selected, geoData])

  const useCurrent = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser. Please enter location manually.')
      return
    }
    setLocating(true); setError('')
    navigator.geolocation.getCurrentPosition(
      async ({ coords: { latitude: lat, longitude: lng } }) => {
        try {
          // Drop blue dot on map
          if (mapInst.current) {
            const icon = L.divIcon({
              className: '',
              html: `<div style="position:relative;width:20px;height:20px">
                <div style="position:absolute;inset:0;background:#3b82f6;border-radius:50%;animation:lp 1.8s infinite;opacity:0.3"></div>
                <div style="position:absolute;inset:4px;background:#3b82f6;border:2px solid white;border-radius:50%;box-shadow:0 0 6px #3b82f6"></div>
              </div><style>@keyframes lp{0%,100%{transform:scale(1)}50%{transform:scale(2.2)}}</style>`,
              iconAnchor: [10, 10],
            })
            L.marker([lat, lng], { icon }).addTo(mapInst.current)
            mapInst.current.setView([lat, lng], 14)
          }
          const addr = await reverseGeocode(lat, lng)
          // Show address + coordinates so user can verify accuracy
          setPickup(`${addr} (${lat.toFixed(5)}, ${lng.toFixed(5)})`)
          setGeoData(prev => ({ ...prev, currentLat: lat, currentLng: lng }))
        } catch {
          setPickup(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)
        }
        setLocating(false)
      },
      (err) => {
        if (err.code === 1) {
          setError('Location blocked. To allow: click the 🔒 lock icon in your browser address barSite settingsLocationAllow. Or enter your pickup manually.')
        } else if (err.code === 2) {
          setError('Location unavailable. Please enter your pickup location manually.')
        } else {
          setError('Location timed out. Please enter your pickup location manually.')
        }
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  const findRoutes = async (e) => {
    e.preventDefault(); setError(''); setRoutes([]); setSelected(null); setSaved(false); setLoading(true)
    try {
      // Use stored GPS coords for pickup if available (more accurate than geocoding the address)
      let from
      if (geoData?.currentLat && geoData?.currentLng) {
        from = { lat: geoData.currentLat, lng: geoData.currentLng, display: pickup }
      } else {
        from = await geocode(pickup)
      }
      const to = await geocode(drop)
      setGeoData({ from, to })
      const r = await getRoutes(from.lat, from.lng, to.lat, to.lng)
      setRoutes(r); setSelected(0)
    } catch (err) { setError(err.message) }
    setLoading(false)
  }

  const confirm = async () => {
    if (selected === null || !geoData) return
    const r = routes[selected]
    try {
      await fetch(`${API}/request`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPhone: localStorage.getItem('bb_phone') || '',
          userName:  localStorage.getItem('bb_name')  || '',
          pickupAddress: geoData.from.display, dropAddress: geoData.to.display,
          pickupLat: geoData.from.lat, pickupLng: geoData.from.lng,
          dropLat:   geoData.to.lat,   dropLng:   geoData.to.lng,
          distanceKm: parseFloat(r.distanceKm), durationMin: r.durationMin,
          routeSummary: r.summary,
        }),
      })
      setSaved(true)
      setTimeout(() => navigate('/booking/matches', {
        state: {
          pickup,
          drop,
          fromLat: geoData.from.lat,
          fromLng: geoData.from.lng,
          toLat:   geoData.to.lat,
          toLng:   geoData.to.lng,
        }
      }), 800)
    } catch { setError('Failed to save.') }
  }

  return (
    <div className="p-6 flex flex-col gap-6 w-full">

      {/* Form — stacked vertically, clean */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4 max-w-2xl">
        <div>
          <h1 className="text-xl text-gray-900">Book a Ride →</h1>
          <p className="text-gray-500 text-xs mt-1">Enter your pickup and drop to find available routes.</p>
        </div>

        <form onSubmit={findRoutes} className="flex flex-col gap-4">
          <div>
            <AutoInput label="Pickup Location" value={pickup} onChange={setPickup} />
            <button type="button" onClick={useCurrent} disabled={locating}
              className="flex items-center gap-1 text-xs mt-1.5 transition"
              style={{ color: locating ? '#ccc' : '#f97316' }}>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1112 6a2.5 2.5 0 010 5.5z"/>
              </svg>
              {locating ? 'Detecting...' : 'Use current location (you can edit if inaccurate)'}
            </button>
          </div>

          <AutoInput label="Drop Location" value={drop} onChange={setDrop} />

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <button type="submit" disabled={loading}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="py-3 rounded-xl text-sm transition disabled:opacity-50">
            {loading ? 'Finding routes...' : 'Find Routes →'}
          </button>
        </form>

        {/* Route options */}
        {routes.length > 0 && (
          <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
            <p className="text-xs text-gray-400 uppercase tracking-widest">Select Route</p>
            {routes.map(r => (
              <button key={r.index} onClick={() => setSelected(r.index)}
                className="text-left border rounded-xl px-4 py-3 text-sm transition"
                style={{ borderColor: r.index === selected ? r.color : '#e5e7eb', background: r.index === selected ? r.color + '18' : 'white', color: '#374151' }}>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: r.color, display: 'inline-block' }} />
                  Route {r.index + 1} · {r.distanceKm} km · {r.durationMin} min
                  {r.index === 0 && <span className="ml-auto text-xs bg-orange-100 text-orange-600 px-1.5 rounded">Fastest</span>}
                </div>
              </button>
            ))}
            {!saved
              ? <button onClick={confirm}
                  onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                  onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                  style={{ background: '#f97316', color: 'white' }}
                  className="py-2.5 rounded-xl text-sm transition">
                  Confirm Ride →</button>
              : <p className="text-xs text-green-600">✓ Ride request saved! We'll find you a co-rider.</p>
            }
          </div>
        )}
      </div>

      {/* Map — fixed height, always visible */}
      <div
        ref={mapRef}
        className="w-full rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        style={{ height: '500px' }}
      />
    </div>
  )
}






