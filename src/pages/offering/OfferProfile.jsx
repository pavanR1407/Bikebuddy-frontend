import { useState, useEffect, useRef } from 'react'

const PROFILE_API = 'http://localhost:8080/api/profile'
const RIDER_API   = 'http://localhost:8080/api/riders'

export default function OfferProfile() {
  const phone = localStorage.getItem('bb_phone') || ''

  const [profile, setProfile]   = useState(null)
  const [rider, setRider]       = useState(null)
  const [loading, setLoading]   = useState(true)
  const [msg, setMsg]           = useState('')

  // Name
  const [editName, setEditName] = useState(false)
  const [nameVal, setNameVal]   = useState('')

  // Phone change
  const [phoneStep, setPhoneStep] = useState('idle')
  const [newPhone, setNewPhone]   = useState('')
  const [phoneOtp, setPhoneOtp]   = useState('')
  const [phoneMsg, setPhoneMsg]   = useState('')

  // Email change
  const [emailStep, setEmailStep] = useState('idle')
  const [newEmail, setNewEmail]   = useState('')
  const [emailOtp, setEmailOtp]   = useState('')
  const [emailMsg, setEmailMsg]   = useState('')

  // Vehicle
  const [editVehicle, setEditVehicle]   = useState(false)
  const [vehicleType, setVehicleType]   = useState('')
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [vehicleMsg, setVehicleMsg]     = useState('')

  // Photo
  const [pendingPhoto, setPendingPhoto] = useState(null)
  const [photoSaving, setPhotoSaving]   = useState(false)
  const fileRef = useRef(null)

  const flash = (setter, text) => { setter(text); setTimeout(() => setter(''), 3000) }

  const fetchAll = () => {
    if (!phone) { setLoading(false); return }
    Promise.all([
      fetch(`${PROFILE_API}/${phone}`).then(r => r.json()).catch(() => null),
      fetch(`${RIDER_API}/check/${phone}`).then(r => r.json()).catch(() => null),
    ]).then(([p, r]) => {
      setProfile(p)
      setNameVal(p?.name || '')
      if (r?.registered) {
        setRider(r)
        setVehicleType(r.vehicleType || '')
        setVehicleNumber(r.vehicleNumber || '')
      }
    }).finally(() => setLoading(false))
  }

  useEffect(() => { fetchAll() }, [phone])

  // ── Name ──
  const saveName = async () => {
    await fetch(`${PROFILE_API}/${phone}/name`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nameVal }),
    })
    flash(setMsg, 'Name updated.')
    setEditName(false)
    fetchAll()
  }

  // ── Photo ──
  const handlePhoto = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setPendingPhoto(ev.target.result)
    reader.readAsDataURL(file)
  }

  const savePhoto = async () => {
    setPhotoSaving(true)
    try {
      const res = await fetch(`${PROFILE_API}/${phone}/photo`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profilePhoto: pendingPhoto }),
      })
      if (res.ok) { setPendingPhoto(null); fetchAll(); flash(setMsg, 'Photo saved.') }
      else flash(setMsg, 'Failed to save photo.')
    } catch { flash(setMsg, 'Cannot connect to server.') }
    setPhotoSaving(false)
  }

  const removePhoto = async () => {
    setPendingPhoto(null)
    await fetch(`${PROFILE_API}/${phone}/photo`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profilePhoto: '' }),
    })
    fetchAll()
  }

  // ── Phone change ──
  const requestPhoneChange = async () => {
    setPhoneMsg('')
    const res  = await fetch(`${PROFILE_API}/${phone}/request-phone-change`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPhone }),
    })
    const data = await res.json()
    if (res.ok) { setPhoneStep('otp'); setPhoneMsg(data.message) }
    else setPhoneMsg(data.message)
  }

  const confirmPhoneChange = async () => {
    setPhoneMsg('')
    const res  = await fetch(`${PROFILE_API}/${phone}/confirm-phone-change`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newPhone, otp: phoneOtp }),
    })
    const data = await res.json()
    if (res.ok) {
      localStorage.setItem('bb_phone', newPhone)
      setPhoneStep('idle'); setNewPhone(''); setPhoneOtp(''); setPhoneMsg('')
      fetchAll()
    } else setPhoneMsg(data.message)
  }

  // ── Email change ──
  const requestEmailChange = async () => {
    setEmailMsg('')
    const res  = await fetch(`${PROFILE_API}/${phone}/request-email-change`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newEmail }),
    })
    const data = await res.json()
    if (res.ok) { setEmailStep('otp'); setEmailMsg(data.message) }
    else setEmailMsg(data.message)
  }

  const confirmEmailChange = async () => {
    setEmailMsg('')
    const res  = await fetch(`${PROFILE_API}/${phone}/confirm-email-change`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newEmail, otp: emailOtp }),
    })
    const data = await res.json()
    if (res.ok) {
      setEmailStep('idle'); setNewEmail(''); setEmailOtp(''); setEmailMsg('')
      fetchAll()
    } else setEmailMsg(data.message)
  }

  // ── Vehicle update ──
  const saveVehicle = async () => {
    if (!vehicleType) { setVehicleMsg('Please select a vehicle type.'); return }
    if (!vehicleNumber.trim()) { setVehicleMsg('Please enter a vehicle number.'); return }
    setVehicleMsg('')
    try {
      const res = await fetch(`${RIDER_API}/${phone}/vehicle`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vehicleType, vehicleNumber }),
      })
      if (res.ok) {
        setEditVehicle(false)
        flash(setMsg, 'Vehicle details updated.')
        fetchAll()
      } else {
        setVehicleMsg('Failed to update vehicle details.')
      }
    } catch { setVehicleMsg('Cannot connect to server.') }
  }

  if (loading) return <div className="p-8 text-sm text-gray-400">Loading profile...</div>
  if (!phone || !profile) return <div className="p-8 text-sm text-gray-400">Please log in to view your profile.</div>

  return (
    <div className="p-6 md:p-8 w-full">

      {/* Rider ID banner */}
      <div className="bg-orange-50 border border-orange-100 rounded-2xl px-5 py-3 flex items-center gap-3 mb-6">
        <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-xs shrink-0">
          RID
        </div>
        <div>
          <p className="text-xs text-gray-400">Your Rider ID</p>
          <p className="text-sm text-orange-500 font-mono">{profile.riderUserId || profile.userId}</p>
        </div>
      </div>

      <h1 className="text-xl text-gray-900 mb-6">Rider Profile</h1>

      {msg && <p className="text-green-600 text-xs mb-4">{msg}</p>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Avatar column */}
        <div className="flex flex-col items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          {(pendingPhoto || profile.profilePhoto) ? (
            <img src={pendingPhoto || profile.profilePhoto} alt="avatar"
              className="w-24 h-24 rounded-full object-cover border-2 border-orange-200" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs text-center px-2">
              No photo
            </div>
          )}

          <div className="flex flex-col gap-2 w-full">
            {!profile.profilePhoto && !pendingPhoto ? (
              <button onClick={() => fileRef.current.click()}
                onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                style={{ background: '#f97316', color: 'white' }}
                className="w-full py-2 rounded-xl text-xs transition">
                Upload Photo
              </button>
            ) : (
              <>
                <button onClick={() => fileRef.current.click()}
                  style={{ color: '#f97316', border: '1.5px solid #f97316', background: 'white' }}
                  className="w-full py-2 rounded-xl text-xs transition">Replace</button>
                <button onClick={removePhoto}
                  style={{ color: '#ef4444', border: '1.5px solid #ef4444', background: 'white' }}
                  className="w-full py-2 rounded-xl text-xs transition">Remove</button>
              </>
            )}
            {pendingPhoto && (
              <button onClick={savePhoto} disabled={photoSaving}
                onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#22c55e' }}
                onMouseLeave={e => { e.currentTarget.style.background='#22c55e'; e.currentTarget.style.color='white' }}
                style={{ background: '#22c55e', color: 'white' }}
                className="w-full py-2 rounded-xl text-xs transition disabled:opacity-50">
                {photoSaving ? 'Saving...' : 'Save Photo'}
              </button>
            )}
          </div>

          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
          <p className="text-base text-gray-900 text-center">{profile.name}</p>
          <p className="text-xs text-gray-400 text-center">{profile.email}</p>
        </div>

        {/* Details column */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Name */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-400 uppercase tracking-widest">Full Name</p>
              <button onClick={() => setEditName(!editName)} className="text-xs" style={{ color: '#f97316' }}>
                {editName ? 'Cancel' : 'Edit'}
              </button>
            </div>
            {editName ? (
              <div className="flex gap-2">
                <input value={nameVal} onChange={e => setNameVal(e.target.value)}
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-300" />
                <button onClick={saveName}
                  onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                  onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                  style={{ background: '#f97316', color: 'white' }}
                  className="px-4 py-2 rounded-xl text-sm transition">Save →</button>
              </div>
            ) : (
              <p className="text-sm text-gray-800">{profile.name || '—'}</p>
            )}
          </div>

          {/* Phone */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-400 uppercase tracking-widest">Mobile Number</p>
              {phoneStep === 'idle' && (
                <button onClick={() => setPhoneStep('input')} className="text-xs" style={{ color: '#f97316' }}>Change</button>
              )}
            </div>
            <p className="text-sm text-gray-800 mb-3">+91 {profile.phone}</p>
            {phoneStep === 'input' && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <span className="px-3 py-2.5 text-gray-400 text-sm border-r border-gray-200 bg-gray-50">+91</span>
                  <input value={newPhone} onChange={e => setNewPhone(e.target.value.replace(/\D/g,''))}
                    maxLength={10} placeholder="New 10-digit number"
                    className="flex-1 px-3 py-2.5 text-sm outline-none" />
                </div>
                <div className="flex gap-2">
                  <button onClick={requestPhoneChange}
                    onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                    onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                    style={{ background: '#f97316', color: 'white' }}
                    className="flex-1 py-2 rounded-xl text-sm transition">Send OTP →</button>
                  <button onClick={() => { setPhoneStep('idle'); setPhoneMsg('') }}
                    className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-500">Cancel</button>
                </div>
              </div>
            )}
            {phoneStep === 'otp' && (
              <div className="flex flex-col gap-2">
                <p className="text-xs text-gray-500">OTP sent to your registered email</p>
                <input value={phoneOtp} onChange={e => setPhoneOtp(e.target.value.replace(/\D/g,''))}
                  maxLength={6} placeholder="Enter 6-digit OTP"
                  className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none tracking-widest text-center" />
                <div className="flex gap-2">
                  <button onClick={confirmPhoneChange}
                    onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                    onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                    style={{ background: '#f97316', color: 'white' }}
                    className="flex-1 py-2 rounded-xl text-sm transition">Verify & Update →</button>
                  <button onClick={() => { setPhoneStep('idle'); setPhoneMsg('') }}
                    className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-500">Cancel</button>
                </div>
              </div>
            )}
            {phoneMsg && phoneStep !== 'otp' && <p className="text-xs text-orange-500 mt-1">{phoneMsg}</p>}
          </div>

          {/* Email */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-400 uppercase tracking-widest">Email Address</p>
              {emailStep === 'idle' && (
                <button onClick={() => setEmailStep('input')} className="text-xs" style={{ color: '#f97316' }}>Change</button>
              )}
            </div>
            <p className="text-sm text-gray-800 mb-3">{profile.email || '—'}</p>
            {emailStep === 'input' && (
              <div className="flex flex-col gap-2">
                <input value={newEmail} onChange={e => setNewEmail(e.target.value)}
                  placeholder="Enter new email address"
                  className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-orange-300" />
                <div className="flex gap-2">
                  <button onClick={requestEmailChange}
                    onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                    onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                    style={{ background: '#f97316', color: 'white' }}
                    className="flex-1 py-2 rounded-xl text-sm transition">Send OTP →</button>
                  <button onClick={() => { setEmailStep('idle'); setEmailMsg('') }}
                    className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-500">Cancel</button>
                </div>
              </div>
            )}
            {emailStep === 'otp' && (
              <div className="flex flex-col gap-2">
                <p className="text-xs text-gray-500">OTP sent to {newEmail}</p>
                <input value={emailOtp} onChange={e => setEmailOtp(e.target.value.replace(/\D/g,''))}
                  maxLength={6} placeholder="Enter 6-digit OTP"
                  className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none tracking-widest text-center" />
                <div className="flex gap-2">
                  <button onClick={confirmEmailChange}
                    onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                    onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                    style={{ background: '#f97316', color: 'white' }}
                    className="flex-1 py-2 rounded-xl text-sm transition">Verify & Update →</button>
                  <button onClick={() => { setEmailStep('idle'); setEmailMsg('') }}
                    className="px-4 py-2 rounded-xl text-sm border border-gray-200 text-gray-500">Cancel</button>
                </div>
              </div>
            )}
            {emailMsg && <p className="text-xs text-orange-500 mt-1">{emailMsg}</p>}
          </div>

          {/* Vehicle details */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-gray-400 uppercase tracking-widest">Vehicle Details</p>
              <button onClick={() => { setEditVehicle(!editVehicle); setVehicleMsg('') }}
                className="text-xs" style={{ color: '#f97316' }}>
                {editVehicle ? 'Cancel' : 'Edit'}
              </button>
            </div>

            {!editVehicle ? (
              <div className="flex items-center gap-4">
                <span className="text-3xl">🏍️</span>
                <div>
                  <p className="text-sm text-gray-900 capitalize">{rider?.vehicleType || '—'}</p>
                  <p className="text-xs text-gray-500 mt-0.5 font-mono">{rider?.vehicleNumber || '—'}</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {/* Vehicle type toggle */}
                <div>
                  <p className="text-xs text-gray-400 mb-2">Vehicle Type</p>
                  <div className="flex gap-3">
                    {[
                      { value: 'bike', label: '🏍️  Bike' },
                      ].map(v => (
                      <button key={v.value} type="button" onClick={() => setVehicleType(v.value)}
                        style={vehicleType === v.value
                          ? { background: '#f97316', color: 'white' }
                          : { background: 'white', color: '#374151', border: '1.5px solid #e5e7eb' }}
                        className="flex-1 py-2.5 rounded-xl text-sm transition">
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vehicle number */}
                <div>
                  <p className="text-xs text-gray-400 mb-1">Vehicle Number</p>
                  <input
                    value={vehicleNumber}
                    onChange={e => setVehicleNumber(e.target.value.toUpperCase())}
                    placeholder="e.g. TN 09 AB 1234"
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-orange-300 font-mono tracking-wider"
                  />
                </div>

                {vehicleMsg && <p className="text-xs text-red-500">{vehicleMsg}</p>}

                <button onClick={saveVehicle}
                  onMouseEnter={e => { e.currentTarget.style.background='white'; e.currentTarget.style.color='#f97316' }}
                  onMouseLeave={e => { e.currentTarget.style.background='#f97316'; e.currentTarget.style.color='white' }}
                  style={{ background: '#f97316', color: 'white' }}
                  className="py-2.5 rounded-xl text-sm transition">
                  Save Vehicle Details →
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}


