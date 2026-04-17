import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function AboutUs() {
  return (
    <div className="font-sans">
      <Navbar />
      <div className="pt-24 pb-20 bg-white min-h-screen">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex items-center justify-center">
            <img src="/bike.jpg" alt="BikeBuddy" className="w-full max-w-md object-contain hover:scale-105 transition-transform duration-300" />
          </div>
          <div>
            <span className="text-orange-500 uppercase tracking-widest text-sm">About Us</span>
            <h2 className="text-4xl text-gray-900 mt-2 mb-4">
              What is <span className="text-orange-500">BikeBuddy?</span>
            </h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              BikeBuddy is a smart ride-sharing application built with mobile technologies that connects
              people traveling on the same route. Whether you own a bike or you're just looking
              for a ride — BikeBuddy makes commuting affordable and social.
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">
              Riders who don't have a vehicle can share a ride with someone who does. The travel cost
              (equivalent to the bus fare) is shared with the vehicle owner — a win-win for everyone.
              No more waiting for buses or spending on expensive cabs.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                <p className="text-2xl mb-1">🌍</p>
                <p className=" text-gray-800">Eco Friendly</p>
                <p className="text-gray-500 text-sm">Fewer vehicles, less pollution</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
                <p className="text-2xl mb-1">💰</p>
                <p className=" text-gray-800">Cost Effective</p>
                <p className="text-gray-500 text-sm">Pay only bus fare equivalent</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}








