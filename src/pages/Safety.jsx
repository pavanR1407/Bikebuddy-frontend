import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const points = [
  { icon: '✅', title: 'ID Verified Users', desc: 'All users verified with government-issued ID before they can offer or request rides.' },
  { icon: '📞', title: 'Emergency SOS', desc: 'One-tap SOS button that alerts your emergency contacts and shares your live location.' },
  { icon: '🗺️', title: 'Live Location Sharing', desc: 'Share your real-time ride location with family or friends for peace of mind.' },
  { icon: '⭐', title: 'Rider Ratings', desc: 'Every ride is rated. Low-rated users are flagged and reviewed by our safety team.' },
]

export default function Safety() {
  return (
    <div className="font-sans">
      <Navbar />
      <div className="pt-24 pb-20 bg-gray-50 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-orange-500 uppercase tracking-widest text-sm">Your Safety First</span>
            <h2 className="text-4xl text-gray-900 mt-2 mb-4">
              Ride Safe with <span className="text-orange-500">BikeBuddy</span>
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Safety is our top priority. We've built multiple layers of protection so you can
              share rides with confidence, whether you're a rider or a vehicle owner.
            </p>
            <div className="flex flex-col gap-5">
              {points.map((s, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                    {s.icon}
                  </div>
                  <div>
                    <h4 className=" text-gray-800">{s.title}</h4>
                    <p className="text-gray-500 text-sm mt-1">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        <div className="flex justify-center">
            <div className="relative rounded-5xl overflow-hidden shadow-xl">
              <img src="/safety.png" alt="Safe Ride" className="w-80 h-72 object-contain  p-0.1" />
              <div className="absolute -bottom-5 -right-5 bg-white rounded-2xl shadow-lg px-5 py-4 border border-orange-100">
              
                
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}








