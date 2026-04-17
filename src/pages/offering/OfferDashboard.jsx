import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8080/api/riders'

export default function OfferDashboard() {
  const navigate = useNavigate()
  const phone    = localStorage.getItem('bb_phone') || ''
  const name     = localStorage.getItem('bb_name')  || ''
  const [history, setHistory]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [riderInfo, setRiderInfo] = useState({})

  useEffect(() => {
    if (!phone) { setLoading(false); return }
    fetch(`${API}/check/${phone}`)
      .then(r => r.json())
      .then(d => setRiderInfo(d))
      .catch(() => {})

    fetch(`${API}/history/${phone}`)
      .then(r => r.json())
      .then(d => setHistory(Array.isArray(d) ? d : []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false))
  }, [phone])

  const active    = history.filter(r => r.status === 'active')
  const completed = history.filter(r => r.status === 'completed' || r.status === 'cancelled')

  const stats = [
    { label: 'Total Offered',  value: history.length,   color: '#f97316' },
    { label: 'Active Rides',   value: active.length,    color: '#3b82f6' },
    { label: 'Completed',      value: completed.length, color: '#22c55e' },
    { label: 'Vehicle',        value: riderInfo.vehicleType || '—', color: '#a855f7' },
  ]

  return (
    <div className="p-6 md:p-8 w-full">
      <div className="mb-8">
        <h1 className="text-2xl text-gray-900">{name ? `Welcome, ${name}` : 'Rider Dashboard'}</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your ride offers and track your activity.</p>
      </div>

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

      {riderInfo.vehicleType && (
        <section className="mb-8">
          <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Your Vehicle</h2>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
            <span className="text-4xl">🏍️</span>
            <div>
              <p className="text-sm text-gray-900 capitalize">{riderInfo.vehicleType}</p>
              <p className="text-xs text-gray-500 mt-0.5">{riderInfo.vehicleNumber}</p>
            </div>
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Quick Offer</h2>
        <div className="bg-orange-50 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-orange-100">
          <div>
            <p className="text-gray-900 text-base">Ready to offer a ride?</p>
            <p className="text-gray-500 text-sm mt-1">Post your route and let co-riders join your journey.</p>
          </div>
          <button onClick={() => navigate('/offering/post')}
            onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
            onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
            style={{ background: '#f97316', color: 'white' }}
            className="px-6 py-3 rounded-xl text-sm transition shrink-0">
            Post a Ride →
          </button>
        </div>
      </section>

      <section>
        <h2 className="text-xs text-gray-400 uppercase tracking-widest mb-4">Recent Activity</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-50">
          {loading ? (
            <div className="px-5 py-6 text-sm text-gray-400">Loading...</div>
          ) : history.length > 0 ? history.slice(0, 5).map((r, i) => (
            <div key={i} className="flex items-start gap-4 px-5 py-4">
              <div className="w-2 h-2 rounded-full bg-orange-400 mt-2 shrink-0" />
              <div>
                <p className="text-sm text-gray-700">
                  <span className="text-orange-500">{r.fromAddress?.split(',')[0]}</span>
                  {' → '}
                  <span className="text-gray-700">{r.toAddress?.split(',')[0]}</span>
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {r.availableSeats} seat{r.availableSeats > 1 ? 's' : ''} · ₹{r.farePerSeat}/seat · {r.status}
                </p>
              </div>
            </div>
          )) : (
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

