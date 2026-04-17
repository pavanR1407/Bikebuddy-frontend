import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import BookRide from './pages/BookRide'
import AboutUs from './pages/AboutUs'
import WhyChooseUs from './pages/WhyChooseUs'
import Safety from './pages/Safety'
import ContactUs from './pages/ContactUs'
import Verified from './pages/Verified'

// Booking section
import BookingLayout from './pages/booking/BookingLayout'
import BookRideForm from './pages/booking/BookRideForm'
import Dashboard from './pages/booking/Dashboard'
import MyRides from './pages/booking/MyRides'
import Profile from './pages/booking/Profile'
import RideCostEstimator from './pages/booking/RideCostEstimator'
import RideMatches from './pages/booking/RideMatches'
import ScheduleRide from './pages/booking/ScheduleRide'
import BookingSetup from './pages/booking/BookingSetup'

// Offering section
import OfferingLayout from './pages/offering/OfferingLayout'
import OfferDashboard from './pages/offering/OfferDashboard'
import PostRide from './pages/offering/PostRide'
import OfferMyRides from './pages/offering/OfferMyRides'
import OfferProfile from './pages/offering/OfferProfile'
import OfferScheduleRide from './pages/offering/OfferScheduleRide'
import OfferSetup from './pages/offering/OfferSetup'
import RideCostEstimatorOffer from './pages/booking/RideCostEstimator'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/book-ride" element={<BookRide />} />
      <Route path="/verified" element={<Verified />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/why-choose-us" element={<WhyChooseUs />} />
      <Route path="/safety" element={<Safety />} />
      <Route path="/contact" element={<ContactUs />} />

      {/* Setup pages — full screen, no sidebar */}
      <Route path="/booking/setup" element={<BookingSetup />} />
      <Route path="/offering/setup" element={<OfferSetup />} />

      {/* Booking section */}
      <Route path="/booking" element={<BookingLayout />}>
        <Route index element={<Navigate to="setup" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="book" element={<BookRideForm />} />
        <Route path="schedule" element={<ScheduleRide />} />
        <Route path="my-rides" element={<MyRides />} />
        <Route path="estimator" element={<RideCostEstimator />} />
        <Route path="matches" element={<RideMatches />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Offering — go directly to setup (which auto-skips for returning users) */}
      <Route path="/offering" element={<Navigate to="/offering/setup" replace />} />

      {/* Offering section with sidebar */}
      <Route path="/offering" element={<OfferingLayout />}>
        <Route path="dashboard" element={<OfferDashboard />} />
        <Route path="post" element={<PostRide />} />
        <Route path="schedule" element={<OfferScheduleRide />} />
        <Route path="my-rides" element={<OfferMyRides />} />
        <Route path="estimator" element={<RideCostEstimatorOffer />} />
        <Route path="profile" element={<OfferProfile />} />
      </Route>
    </Routes>
  )
}
