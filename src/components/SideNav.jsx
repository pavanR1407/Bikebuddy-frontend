import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'

const HomeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l9-9 9 9M5 10v9a1 1 0 001 1h4v-5h4v5h4a1 1 0 001-1v-9" />
  </svg>
)
const BikeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 6h2l2 5M5.5 17.5L9 10l3 4h4.5L14 8h-3" />
  </svg>
)
const RidesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
)
const EstimatorIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
)
const ScheduleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
  </svg>
)
const ProfileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
)
const LogoutIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
  </svg>
)
const MenuIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
)
const CloseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
)

const links = [
  { to: '/booking/dashboard', icon: <HomeIcon />,      label: 'Dashboard' },
  { to: '/booking/book',      icon: <BikeIcon />,      label: 'Book a Ride' },
  { to: '/booking/schedule',  icon: <ScheduleIcon />,  label: 'Schedule Ride' },
  { to: '/booking/my-rides',  icon: <RidesIcon />,     label: 'My Rides' },
  { to: '/booking/estimator', icon: <EstimatorIcon />, label: 'Cost Estimator' },
]

export default function SideNav() {
  const navigate  = useNavigate()
  const [open, setOpen] = useState(false)

  const navContent = (
    <>
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {links.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition
              ${isActive
                ? 'bg-orange-500 text-white'
                : 'text-gray-600 hover:bg-orange-50 hover:text-orange-500'}`
            }
          >
            {icon}{label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-gray-100 flex flex-col gap-1">
        <NavLink
          to="/booking/profile"
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition
            ${isActive
              ? 'bg-orange-500 text-white'
              : 'text-gray-600 hover:bg-orange-50 hover:text-orange-500'}`
          }
        >
          <ProfileIcon />Profile
        </NavLink>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition w-full border-t border-gray-100 pt-3 mt-1"
          style={{ color: '#ef4444' }}
        >
          <LogoutIcon />Log Out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-56 bg-white border-r border-gray-100 shadow-sm flex-col z-40">
        <div className="px-6 py-5 border-b border-gray-100">
          <span className="text-xl text-black">Bike<span className="text-orange-500">Buddy</span></span>
        </div>
        {navContent}
      </aside>

      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 shadow-sm flex items-center justify-between px-4 py-3">
        <button onClick={() => setOpen(!open)} style={{ color: '#374151' }}>
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
        <span className="text-xl text-black">Bike<span className="text-orange-500">Buddy</span></span>
      </div>

      {/* ── Mobile drawer ── */}
      {open && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          {/* Drawer */}
          <aside className="relative w-64 bg-white h-full flex flex-col shadow-xl">
            <div className="px-6 py-5 border-b border-gray-100">
              <span className="text-xl text-black">Bike<span className="text-orange-500">Buddy</span></span>
            </div>
            {navContent}
          </aside>
        </div>
      )}
    </>
  )
}


