import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function WhyChooseUs() {
  return (
    <div className="font-sans">
      <Navbar />
      <div className="pt-24 pb-20 bg-white min-h-screen">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">

          {/* Left — image */}
          <div className="flex items-center justify-center">
            <img src="/route.jpg" alt="Why Choose BikeBuddy" className="w-full max-w-md object-contain hover:scale-105 transition-transform duration-300" />
          </div>

          {/* Right — text */}
          <div>
            <span className="text-orange-500 uppercase tracking-widest text-sm">Why Choose Us</span>
            <h2 className="text-4xl text-gray-900 mt-2 mb-4">
              Why Choose <span className="text-orange-500">BikeBuddy?</span>
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              We're not just another ride app. BikeBuddy is built to make everyday commuting
              smarter, safer, and more affordable for everyone on the same route.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                <p className="text-2xl mb-1">🔒</p>
                <p className="text-gray-800">Verified Riders</p>
                <p className="text-gray-500 text-sm">Every user is ID verified</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                <p className="text-2xl mb-1">📍</p>
                <p className="text-gray-800">Smart Route Match</p>
                <p className="text-gray-500 text-sm">Best match for your route</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                <p className="text-2xl mb-1">💸</p>
                <p className="text-gray-800">Fair Fare Split</p>
                <p className="text-gray-500 text-sm">Auto-calculated fare share</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                <p className="text-2xl mb-1">🌟</p>
                <p className="text-gray-800">Rated Community</p>
                <p className="text-gray-500 text-sm">Trustworthy mutual ratings</p>
              </div>
            </div>
          </div>

        </div>
      </div>
      <Footer />
    </div>
  )
}


