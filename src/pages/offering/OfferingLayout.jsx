import { Outlet } from 'react-router-dom'
import OfferSideNav from '../../components/OfferSideNav'

export default function OfferingLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <OfferSideNav />
      <main className="flex-1 md:ml-56 pt-16 md:pt-0 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
