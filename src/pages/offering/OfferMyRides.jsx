import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8080/api/riders'

function RideDetail({ ride, onBack, onCancel }) {
  const isScheduled = ride.status === 'scheduled'
  const isActive    = ride.status === 'active'
  const isCompleted = ride.status === 'completed'
  const canCancel   = isActive || isScheduled
  const statusColor = isScheduled ? '#a855f7' : isActive ? '#f97316' : isCompleted ? '#22c55e' : '#9ca3af'
  const statusLabel = isScheduled ? 'Scheduled' : isActive ? 'Active' : isCompleted ? 'Completed' : 'Cancelled'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 max-w-lg">
      <button onClick={onBack} className="text-xs mb-4 flex items-center gap-1 transition"
        style={{ color: '#f97316' }}>
        Back
      </button>

      <div className="flex items-center gap-2 mb-5">
        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: statusColor, display: 'inline-block' }} />
        <span className="text-xs uppercase tracking-widest" style={{ color: statusColor }}>{statusLabel}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'From',      value: ride.fromAddress?.split(',').slice(0, 2).join(',') },
          { label: 'To',        value: ride.toAddress?.split(',').slice(0, 2).join(',') },
          { label: 'Distance',  value: `${ride.distanceKm} km` },
          { label: 'Duration',  value: `${ride.durationMin} min` },
          { label: 'Fare/Seat', value: `₹${ride.farePerSeat}` },
          { label: 'Seats',     value: `${ride.availableSeats} available` },
          { label: 'Route',     value: ride.routeSummary || '—' },
          ...(isScheduled ? [{
            label: 'Scheduled For',
            value: ride.scheduledAt
              ? new Date(ride.scheduledAt).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
              : '—'
          }] : [{
            label: 'Posted on',
            value: ride.createdAt
              ? new Date(ride.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
              : '—'
          }]),
        ].map((d, i) => (
          <div key={i} className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-1">{d.label}</p>
            <p className="text-sm text-gray-800 break-words">{d.value}</p>
          </div>
        ))}
      </div>

      {/* Co-riders */}
      {ride.passengers?.length > 0 && (
        <div className="bg-orange-50 rounded-xl p-4 border border-orange-100 mb-4">
          <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Co-Riders</p>
          {ride.passengers.map((p, i) => (
            <div key={i} className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-orange-400 shrink-0" />
              <p className="text-sm text-gray-800">{p.name}</p>
              <p className="text-xs text-gray-500 ml-auto">{p.phone}</p>
            </div>
          ))}
        </div>
      )}

      {/* Scheduled banner */}
      {isScheduled && (
        <div className="bg-purple-50 rounded-xl p-4 border border-purple-100 mb-4">
          <p className="text-xs text-purple-400 uppercase tracking-widest mb-1">Scheduled Ride Offer</p>
          <p className="text-sm text-gray-700">
            Departing on{' '}
            <span className="text-purple-500">
              {ride.scheduledAt
                ? new Date(ride.scheduledAt).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
                : '—'}
            </span>
          </p>
        </div>
      )}

      {canCancel && (
        <button
          onClick={() => onCancel(ride.id)}
          onMouseEnter={e => { e.currentTarget.style.background='#ef4444'; e.currentTarget.style.color='white' }}
          onMouseLeave={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#ef4444' }}
          style={{ background: 'white', color: '#ef4444', border: '1.5px solid #ef4444' }}
          className="w-full py-3 rounded-xl text-sm transition">
          Cancel Ride
        </button>
      )}
    </div>
  )
}

function RideCard({ ride, onClick }) {
  const isScheduled = ride.status === 'scheduled'
  const isActive    = ride.status === 'active'
  const isCompleted = ride.status === 'completed'
  const statusColor = isScheduled ? '#a855f7' : isActive ? '#f97316' : isCompleted ? '#22c55e' : '#9ca3af'
  const statusLabel = isScheduled ? 'Scheduled' : isActive ? 'Active' : isCompleted ? 'Completed' : 'Cancelled'

  return (
    <div onClick={() => onClick(ride)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 cursor-pointer hover:shadow-md hover:border-orange-200 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: statusColor, display: 'inline-block' }} />
            <span className="text-xs uppercase tracking-widest" style={{ color: statusColor }}>{statusLabel}</span>
          </div>
          <p className="text-sm text-gray-900">
            <span className="text-orange-500">{ride.fromAddress?.split(',')[0]}</span>
            {' → '}
            <span className="text-gray-700">{ride.toAddress?.split(',')[0]}</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">
            {ride.distanceKm} km · {ride.durationMin} min · ₹{ride.farePerSeat}/seat · {ride.availableSeats} seat{ride.availableSeats > 1 ? 's' : ''}
            {isScheduled && ride.scheduledAt
              ? ` · 🗓 ${new Date(ride.scheduledAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`
              : ride.createdAt
                ? ` · ${new Date(ride.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                : ''}
          </p>
        </div>
        <span className="text-xs text-gray-300 shrink-0 mt-1">View</span>
      </div>
    </div>
  )
}

export default function OfferMyRides() {
  const navigate = useNavigate()
  const phone    = localStorage.getItem('bb_phone') || ''

  const [tab, setTab]         = useState('active')
  const [rides, setRides]     = useState([])
  const [loading, setLoading] = useState(true)
  const [detail, setDetail]   = useState(null)

  const fetchRides = () => {
    if (!phone) { setLoading(false); return }
    setLoading(true)
    fetch(`${API}/history/${phone}`)
      .then(r => r.json())
      .then(data => setRides(Array.isArray(data) ? data : []))
      .catch(() => setRides([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchRides() }, [phone])

  const active    = rides.filter(r => r.status === 'active')
  const scheduled = rides.filter(r => r.status === 'scheduled')
  const completed = rides.filter(r => r.status === 'completed' || r.status === 'cancelled')

  const handleCancel = async (id) => {
    try {
      const res = await fetch(`${API}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      })
      if (res.ok) { setDetail(null); fetchRides() }
      else alert('Failed to cancel ride. Please try again.')
    } catch {
      alert('Cannot connect to server. Please try again.')
    }
  }

  const shown = tab === 'active' ? active : tab === 'scheduled' ? scheduled : completed

  if (detail) {
    return (
      <div className="p-8 w-full">
        <RideDetail ride={detail} onBack={() => setDetail(null)} onCancel={handleCancel} />
      </div>
    )
  }

  return (
    <div className="p-8 w-full">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl text-gray-900">My Rides</h1>
          <p className="text-gray-500 text-xs mt-1">All your offered rides in one place.</p>
        </div>
        <button
          onClick={() => navigate('/offering/post')}
          onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
          onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
          style={{ background: '#f97316', color: 'white' }}
          className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm transition">
          + Post a Ride
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-full sm:w-fit mb-6 overflow-x-auto">
        {[
          { key: 'active',    label: `Active (${active.length})` },
          { key: 'scheduled', label: `Scheduled (${scheduled.length})` },
          { key: 'completed', label: `Completed (${completed.length})` },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className="flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm transition whitespace-nowrap"
            style={tab === t.key
              ? { background: 'white', color: t.key === 'scheduled' ? '#a855f7' : '#f97316', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
              : { color: '#6b7280' }}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading rides...</p>
      ) : !phone ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-sm">Please log in to see your rides.</p>
        </div>
      ) : shown.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
          <p className="text-gray-400 text-sm mb-3">
            {tab === 'active'
              ? rides.length === 0
                ? 'No rides posted yet. Post your first ride to start earning.'
                : 'No active rides.'
              : tab === 'scheduled'
              ? 'No scheduled rides. Plan ahead using Schedule Ride.'
              : 'No completed rides yet.'}
          </p>
          {tab === 'active' && (
            <button
              onClick={() => navigate('/offering/post')}
              onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
              onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
              style={{ background: '#f97316', color: 'white' }}
              className="px-6 py-2.5 rounded-xl text-sm transition">
              Post your first ride
            </button>
          )}
          {tab === 'scheduled' && (
            <button
              onClick={() => navigate('/offering/schedule')}
              onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#a855f7' }}
              onMouseLeave={e => { e.currentTarget.style.background='#a855f7'; e.currentTarget.style.color='white' }}
              style={{ background: '#a855f7', color: 'white' }}
              className="px-6 py-2.5 rounded-xl text-sm transition">
              Schedule a Ride
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3 max-w-lg">
          {shown.map(r => (
            <RideCard key={r.id} ride={r} onClick={setDetail} />
          ))}
        </div>
      )}
    </div>
  )
}
