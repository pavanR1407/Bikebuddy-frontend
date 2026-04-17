import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const RIDERS_API = 'http://localhost:8080/api/riders'

function RiderCard({ rider, onClick }) {
  return (
    <div
      onClick={() => onClick(rider)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 cursor-pointer hover:shadow-md hover:border-orange-200 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-4">
        {/* Avatar */}
        <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 text-lg shrink-0">
          {rider.name[0]}
        </div>

        {/* Info */}
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-gray-900 text-sm">{rider.name}</p>
            {rider.verified && (
              <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">✓ Verified</span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{rider.vehicle} · {rider.vehicleModel}</p>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-yellow-400 text-xs">★</span>
            <span className="text-xs text-gray-600">{rider.rating} · {rider.totalRides} rides</span>
          </div>
        </div>

        {/* Fare */}
        <div className="text-right shrink-0">
          <p className="text-orange-500 text-lg">₹{rider.farePerSeat}</p>
          <p className="text-xs text-gray-400">per seat</p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between text-xs text-gray-500">
        <span>🕐 {rider.departureTime}</span>
        <span>📍 {rider.distanceKm} km · {rider.durationMin} min</span>
        <span>💺 {rider.availableSeats} seat{rider.availableSeats > 1 ? 's' : ''} left</span>
      </div>
    </div>
  )
}

function RiderDetail({ rider, onBack, onBook }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 max-w-lg">
      <button onClick={onBack} className="text-xs transition mb-4 flex items-center gap-1" style={{ color: '#f97316' }}>Back to matches
      </button>

      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center text-orange-500 text-2xl">
          {rider.name[0]}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-gray-900">{rider.name}</p>
            {rider.verified && <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">✓ Verified</span>}
          </div>
          <div className="flex items-center gap-1 mt-1">
            <span className="text-yellow-400 text-sm">★</span>
            <span className="text-sm text-gray-600">{rider.rating} · {rider.totalRides} rides</span>
          </div>
        </div>
      </div>

      {/* Details grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {[
          { label: 'Vehicle',       value: `${rider.vehicle} · ${rider.vehicleModel}` },
          { label: 'Vehicle No.',   value: rider.vehicleNumber },
          { label: 'From',          value: rider.from },
          { label: 'To',            value: rider.to },
          { label: 'Departure',     value: rider.departureTime },
          { label: 'Seats Left',    value: `${rider.availableSeats} seat${rider.availableSeats > 1 ? 's' : ''}` },
          { label: 'Distance',      value: `${rider.distanceKm} km` },
          { label: 'Est. Duration', value: `${rider.durationMin} min` },
        ].map((d, i) => (
          <div key={i} className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{d.label}</p>
            <p className="text-sm text-gray-800">{d.value}</p>
          </div>
        ))}
      </div>

      {/* Fare */}
      <div className="bg-orange-50 rounded-xl p-4 flex items-center justify-between mb-5 border border-orange-100">
        <div>
          <p className="text-xs text-gray-500">Fare per seat</p>
          <p className="text-2xl text-orange-500">₹{rider.farePerSeat}</p>
        </div>
        <p className="text-xs text-gray-400 max-w-xs text-right">Bus fare equivalent split between co-riders</p>
      </div>

      <button
        onClick={() => onBook()}
        onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
        onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
        style={{ background: '#f97316', color: 'white' }}
        className="w-full py-3 rounded-xl text-sm transition"
      >
        Request This Ride →</button>
    </div>
  )
}

export default function RideMatches() {
  const location = useLocation()
  const navigate = useNavigate()
  const { pickup, drop, fromLat, fromLng, toLat, toLng } = location.state || {}
  const [selected, setSelected]           = useState(null)
  const [phase, setPhase]                 = useState('list')
  const [riders, setRiders]               = useState([])
  const [loadingRiders, setLoadingRiders] = useState(true)

  const preferredVehicle = localStorage.getItem('bb_vehicle') || 'both'

  useEffect(() => {
    if (!fromLat || !fromLng || !toLat || !toLng) { setLoadingRiders(false); return }
    fetch(`${RIDERS_API}/match?fromLat=${fromLat}&fromLng=${fromLng}&toLat=${toLat}&toLng=${toLng}&radius=5`)
      .then(r => r.json())
      .then(data => {
        const list = Array.isArray(data) ? data : []
        setRiders(list.filter(r => {
          if (!preferredVehicle || preferredVehicle === 'both') return true
          return r.vehicle?.toLowerCase() === preferredVehicle.toLowerCase()
        }))
      })
      .catch(() => setRiders([]))
      .finally(() => setLoadingRiders(false))
  }, [fromLat, fromLng, toLat, toLng])

  const handleBook = () => {
    setPhase('animating')
    setTimeout(() => setPhase('done'), 2200)
  }

  // GPay-style animation phase
  if (phase === 'animating') {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 gap-6">
        <div className="relative w-32 h-32">
          <span className="absolute inset-0 rounded-full bg-orange-100 animate-ping opacity-60" />
          <svg viewBox="0 0 100 100" className="w-32 h-32 absolute inset-0">
            <circle cx="50" cy="50" r="44" fill="none" stroke="#f97316" strokeWidth="5"
              strokeDasharray="276" strokeDashoffset="276" strokeLinecap="round"
              style={{ animation: 'drawCircle 0.8s ease forwards 0.1s' }} />
            <polyline points="28,52 44,68 72,36" fill="none" stroke="#f97316" strokeWidth="6"
              strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="60" strokeDashoffset="60"
              style={{ animation: 'drawCheck 0.5s ease forwards 0.9s' }} />
          </svg>
        </div>
        <p className="text-gray-600 text-lg tracking-wide animate-pulse">Processing...</p>
        <style>{`
          @keyframes drawCircle { to { stroke-dashoffset: 0; } }
          @keyframes drawCheck  { to { stroke-dashoffset: 0; } }
        `}</style>
      </div>
    )
  }

  // Success phase
  if (phase === 'done') {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-96 gap-4"
        style={{ animation: 'fadeIn 0.5s ease' }}>
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center">
          <svg viewBox="0 0 100 100" className="w-14 h-14">
            <circle cx="50" cy="50" r="44" fill="none" stroke="#f97316" strokeWidth="5" />
            <polyline points="28,52 44,68 72,36" fill="none" stroke="#f97316" strokeWidth="6"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="text-xl text-gray-900">Ride Requested!</h2>
        <p className="text-gray-500 text-sm text-center max-w-sm">
          Your ride request has been sent to the rider. They'll confirm shortly.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 mt-2 w-full sm:w-auto">
          <button
            onClick={() => { setPhase('list'); setSelected(null) }}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="w-full sm:w-auto px-6 py-3 rounded-xl text-sm transition">
            Back to Riders
          </button>
          <button
            onClick={() => navigate('/booking/dashboard')}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm transition">
            Go to Dashboard →
          </button>
        </div>
        <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }`}</style>
      </div>
    )
  }

  return (
    <div className="p-6 w-full">
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => navigate('/booking/book')}
          className="text-xs transition flex items-center gap-1"
          style={{ color: '#f97316' }}>Back to Book a Ride
        </button>
      </div>
      <div className="mb-4">
        <h1 className="text-xl text-gray-900">Available Riders</h1>
        <p className="text-gray-500 text-xs mt-1">
          {pickup && drop
            ? `Riders going from ${pickup.split(',')[0]} to ${drop.split(',')[0]}`
            : 'Riders on your route'}
        </p>
        {preferredVehicle && preferredVehicle !== 'both' && (
          <p className="text-xs text-orange-500 mt-1">
            Showing {preferredVehicle} riders based on your preference
          </p>
        )}
      </div>

        {selected ? (
        <RiderDetail rider={selected} onBack={() => setSelected(null)} onBook={handleBook} />
      ) : (
        <div className="flex flex-col gap-3 max-w-sm">
          {loadingRiders ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <p className="text-gray-400 text-sm">Finding riders on your route...</p>
            </div>
          ) : riders.length > 0 ? riders.map((r, i) => (
            <RiderCard key={r.id || i} rider={r} onClick={setSelected} />
          )) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
              <p className="text-gray-400 text-sm">No riders found on this route yet.</p>
              <p className="text-gray-300 text-xs mt-1">Check back soon or try a different route.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}



