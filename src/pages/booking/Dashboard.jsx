import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8080/api/rides'

export default function Dashboard() {
  const navigate  = useNavigate()
  const name      = localStorage.getItem('bb_name')      || ''
  const returning = localStorage.getItem('bb_returning') === 'true'
  const phone     = localStorage.getItem('bb_phone')     || ''

  const [history, setHistory]   = useState([])
  const [loadingH, setLoadingH] = useState(false)

  // Fetch ride history for returning users
  useEffect(() => {
    if (!returning || !phone) return
    setLoadingH(true)
    fetch(`${API}/history/${phone}`)
      .then(r => r.json())
      .then(data => { setHistory(Array.isArray(data) ? data : []) })
      .catch(() => setHistory([]))
      .finally(() => setLoadingH(false))
  }, [returning, phone])

  const stats = returning
    ? [
        { label: 'Total Rides',   value: history.length || '0', color: '#f97316' },
        { label: 'Rides Offered', value: '0',                   color: '#3b82f6' },
        { label: 'Amount Saved',  value: history.length
            ? `₹${(history.reduce((s, r) => s + (r.distanceKm || 0), 0) * 4).toFixed(0)}`
            : '₹0',                                              color: '#22c55e' },
        { label: 'Rating',        value: '—',                   color: '#eab308' },
      ]
    : [
        { label: 'Total Rides',   value: '0',  color: '#f97316' },
        { label: 'Rides Offered', value: '0',  color: '#3b82f6' },
        { label: 'Amount Saved',  value: '₹0', color: '#22c55e' },
        { label: 'Rating',        value: '—',  color: '#eab308' },
      ]

  return (
    <div className="p-8 w-full">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl text-gray-900">
          {returning && name ? `Welcome back, ${name}` : name ? `Welcome, ${name}` : 'Dashboard'}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {returning ? "Good to see you again. Here's your ride summary." : "You're all set! Start by booking your first ride."}
        </p>
      </div>

      {/* Overview */}
      <section className="mb-8">
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Overview of Rides</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
              <p className="text-2xl text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick ride booking */}
      <section className="mb-8">
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Quick Ride Booking</h2>
        <div className="bg-orange-50 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-orange-100">
          <div>
            <p className="text-gray-900 text-base">Ready to ride?</p>
            <p className="text-gray-500 text-sm mt-1">Find a co-rider on your route and split the fare in seconds.</p>
          </div>
          <button
            onClick={() => navigate('/booking/book')}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="px-6 py-3 rounded-xl text-sm transition shrink-0">
            Book a Ride →</button>
        </div>
      </section>

      {/* Recent activity */}
      <section>
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Recent Activity</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          {loadingH ? (
            <div className="px-5 py-6 text-sm text-gray-400">Loading history...</div>
          ) : returning && history.length > 0 ? (
            history.slice(0, 8).map((r, i) => (
              <div key={i} className="flex items-start gap-4 px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-gray-700">
                    Ride from <span className="text-orange-500">{r.pickupAddress?.split(',')[0]}</span> to <span className="text-orange-500">{r.dropAddress?.split(',')[0]}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {r.distanceKm} km · {r.durationMin} min · Status: {r.status}
                  </p>
                </div>
              </div>
            ))
          ) : returning ? (
            <div className="px-5 py-6 text-sm text-gray-400">No ride history yet.</div>
          ) : (
            <>
              <div className="flex items-start gap-4 px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                <p className="text-sm text-gray-700">Welcome to BikeBuddy! Your account is ready.</p>
              </div>
              <div className="flex items-start gap-4 px-5 py-4">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
                <p className="text-sm text-gray-700">Book your first ride to start saving on commute costs.</p>
              </div>
            </>
          )}
        </div>
      </section>

    </div>
  )
}



