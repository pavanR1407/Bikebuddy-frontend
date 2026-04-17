import { Outlet } from 'react-router-dom'
import SideNav from '../../components/SideNav'

export default function BookingLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <SideNav />
      {/* Desktop: offset by sidebar. Mobile: offset by top bar */}
      <main className="flex-1 md:ml-56 pt-16 md:pt-0 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}


