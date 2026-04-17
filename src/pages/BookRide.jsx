import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://localhost:8080/api/auth'

export default function BookRide() {
  const navigate = useNavigate()

  const [step, setStep]           = useState('phone')   // 'phone' | 'details' | 'otp'
  const [phone, setPhone]         = useState('')
  const [name, setName]           = useState('')
  const [email, setEmail]         = useState('')
  const [otp, setOtp]             = useState('')
  const [isReturning, setIsReturning] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')

  // Step 1 — check if phone exists
  const handleCheckPhone = async (e) => {
    e.preventDefault()
    setError('')
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number.')
      return
    }
    setLoading(true)
    try {
      const res  = await fetch(`${API}/check-phone`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      })
      const data = await res.json()
      if (data.exists) {
        // Returning user — prefill and skip to OTP
        setName(data.name)
        setEmail(data.email)
        setIsReturning(true)
        await sendOtp(phone, data.name, data.email)
      } else {
        // New user — show details form
        setIsReturning(false)
        setStep('details')
      }
    } catch {
      setError('Cannot connect to server.')
    }
    setLoading(false)
  }

  // Step 2 — new user submits name + email
  const handleSubmitDetails = async (e) => {
    e.preventDefault()
    setError('')
    if (!name.trim()) { setError('Please enter your name.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email.'); return }
    setLoading(true)
    await sendOtp(phone, name, email)
    setLoading(false)
  }

  const sendOtp = async (ph, nm, em) => {
    try {
      const res  = await fetch(`${API}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: ph, name: nm, email: em }),
      })
      const data = await res.json()
      if (res.ok) {
        setStep('otp')
      } else {
        setError(data.message || 'Failed to send OTP.')
      }
    } catch {
      setError('Cannot connect to server.')
    }
  }

  // Step 3 — verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    if (otp.length !== 6) { setError('Enter the 6-digit OTP.'); return }
    setLoading(true)
    try {
      const res  = await fetch(`${API}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.setItem('bb_name', data.name || '')
        localStorage.setItem('bb_phone', phone)
        localStorage.setItem('bb_userId', data.userId || '')
        localStorage.setItem('bb_returning', data.name ? 'true' : 'false')
        navigate('/verified', { state: { name: data.name, returning: isReturning } })
      } else {
        setError(data.message || 'Invalid OTP.')
      }
    } catch {
      setError('Cannot connect to server.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">

          <div className="text-center mb-10">
            <h1 className="text-3xl text-gray-900">Bike<span className="text-orange-500">Buddy</span></h1>
            <p className="text-gray-500 mt-2 text-sm">Smart Ride Sharing Application</p>
          </div>

          {/* Step 1 — Phone */}
          {step === 'phone' && (
            <form onSubmit={handleCheckPhone} className="bg-orange-50 rounded-3xl p-8 shadow-sm">
              <h2 className="text-xl text-gray-900 mb-1">Enter your mobile number</h2>
              <p className="text-gray-500 text-sm mb-6">We'll check if you're already registered.</p>
              <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white mb-4">
                <span className="px-4 py-3 text-gray-500 text-sm border-r border-gray-300 bg-gray-50">+91</span>
                <input type="tel" maxLength={10} value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile number"
                  className="flex-1 px-4 py-3 text-sm outline-none bg-white" required />
              </div>
              {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl text-sm transition disabled:opacity-60">
                {loading ? 'Checking...' : 'Continue →'}
              </button>
            </form>
          )}

          {/* Step 2 — New user details */}
          {step === 'details' && (
            <form onSubmit={handleSubmitDetails} className="bg-orange-50 rounded-3xl p-8 shadow-sm">
              <h2 className="text-xl text-gray-900 mb-1">Create your account</h2>
              <p className="text-gray-500 text-sm mb-6">First time here! Tell us a bit about you.</p>

              <label className="text-xs text-gray-500 uppercase tracking-widest mb-1 block">Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none bg-white mb-4" required />

              <label className="text-xs text-gray-500 uppercase tracking-widest mb-1 block">Mobile Number</label>
              <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-gray-100 mb-4">
                <span className="px-4 py-3 text-gray-500 text-sm border-r border-gray-300 bg-gray-50">+91</span>
                <span className="flex-1 px-4 py-3 text-sm text-gray-600">{phone}</span>
              </div>

              <label className="text-xs text-gray-500 uppercase tracking-widest mb-1 block">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none bg-white mb-4" required />

              {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl text-sm transition disabled:opacity-60">
                {loading ? 'Sending OTP...' : 'Send OTP to Email →'}
              </button>
              <button type="button" onClick={() => { setStep('phone'); setError('') }}
                className="w-full mt-3 text-gray-500 text-sm hover:text-orange-500 transition">Change number
              </button>
            </form>
          )}

          {/* Step 3 — OTP */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="bg-orange-50 rounded-3xl p-8 shadow-sm">
              <h2 className="text-xl text-gray-900 mb-1">Verify OTP</h2>
              <p className="text-gray-500 text-sm mb-6">
                OTP sent to <span className="text-orange-500">
                  {email.replace(/(.{2})(.*)(@.*)/, '$1***$3')}
                </span>. Check your inbox.
              </p>
              <input type="text" maxLength={6} value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm outline-none bg-white tracking-widest text-center text-lg mb-4" required />
              {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
              <button type="submit" disabled={loading}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl text-sm transition disabled:opacity-60">
                {loading ? 'Verifying...' : 'Verify OTP →'}
              </button>
              <button type="button" onClick={() => { setStep('phone'); setOtp(''); setError('') }}
                className="w-full mt-3 text-gray-500 text-sm hover:text-orange-500 transition">Go back & change details
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  )
}



