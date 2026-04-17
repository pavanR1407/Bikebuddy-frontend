import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ServicesScene from '../components/ServicesScene'

const PHRASES = ['Book a Ride', 'Offer a Ride']

function useTypewriter() {
  const [display, setDisplay] = useState('')
  const [phraseIdx, setPhraseIdx] = useState(0)
  const [charIdx, setCharIdx] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = PHRASES[phraseIdx]
    const speed = deleting ? 60 : 100

    const timer = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1))
        if (charIdx + 1 === current.length) {
          setTimeout(() => setDeleting(true), 1200)
        } else {
          setCharIdx(c => c + 1)
        }
      } else {
        setDisplay(current.slice(0, charIdx - 1))
        if (charIdx - 1 === 0) {
          setDeleting(false)
          setCharIdx(0)
          setPhraseIdx(i => (i + 1) % PHRASES.length)
        } else {
          setCharIdx(c => c - 1)
        }
      }
    }, speed)

    return () => clearTimeout(timer)
  }, [charIdx, deleting, phraseIdx])

  return display
}


function Hero() {
  const buttonText = useTypewriter()

  return (
    <section className="flex items-center pt-20 relative bg-white" style={{ minHeight: '520px', paddingBottom: 0 }}>
      {/* Content */}
      <div className="relative z-10 max-w-10xl mx-auto px-8 flex flex-col items-center text-center w-full mt-36">
        <div>
          <h1 className="text-5xl md:text-6xl text-gray-900 leading-tight mb-6">
            Easy go ,
            <span className="text-orange-500"> Easy share !!</span>
          </h1>
          <p className="text-gray-600 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            BikeBuddy connects commuters traveling the same route. Share a bike ride,
            split the fare, and make your daily commute smarter and more affordable.
          </p>
          <Link
            to="/book-ride"
            className="bg-orange-500 text-white hover:bg-white hover:text-orange-500 w-full max-w-md mx-auto px-10 py-4 rounded-lg shadow-md hover:shadow-lg transition duration-300 ease-in-out inline-flex items-center justify-center gap-2"
          >
            {buttonText}<span className="animate-pulse"></span> 
          </Link>
        </div>
      </div>
    </section>
  )
}

function OurServices() {
  return <ServicesScene />
}

function PromoBanner() {
  return (
    <section className="py-16 ">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-orange-50 rounded-3xl px-10 py-12 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="max-w-sm">
            <h2 className="text-4xl text-black leading-tight mb-2">
              Get Quick Rides,<br />Low Fares
            </h2>
            <div className="w-10 h-1 bg-white rounded-full mb-5" />
            <p className="text-lg mb-8 leading-relaxed">
              In BikeBuddy we ensure our commuters get rides quickly at the most
              affordable prices. Share the route, share the cost — it's that simple.
            </p>
            <Link
              to="/book-ride"
              className="bg-white text-orange-500  hover:bg-orange-500 hover:text-white px-7 py-3 rounded-full transition inline-flex items-center gap-2"
            >
              Book a ride →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 flex-shrink-0">
            <img src="/bike.jpg" alt="Bike" className="w-44 h-36 object-contain bg-white rounded-2xl shadow p-2" />
            
            <img src="/route.jpg" alt="Route" className="w-44 h-36 object-contain bg-white rounded-2xl shadow p-2" />
            <img src="/money.jpg" alt="Fare Split" className="w-44 h-36 object-contain bg-white rounded-2xl shadow p-2" />
          </div>
        </div>
      </div>
    </section>
  )
}

function AppFeatures() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-orange-50 rounded-3xl px-10 py-12 flex flex-col md:flex-row items-center justify-between gap-10">

          {/* Left — image grid */}
          <div className="grid grid-cols-2 gap-3 flex-shrink-0">
            <img src="/bike.jpg" alt="Bike" className="w-44 h-36 object-contain bg-white rounded-2xl shadow p-2" />
            <img src="/route.jpg" alt="Route" className="w-44 h-36 object-contain bg-white rounded-2xl shadow p-2" />
            <img src="/money.jpg" alt="Fare" className="w-44 h-36 object-contain bg-white rounded-2xl shadow p-2" />
            
          </div>

          {/* Right — text */}
          <div className="max-w-sm">
            <h2 className="text-4xl text-gray-900 leading-tight mb-2">
              How BikeBuddy<br />Works for You
            </h2>
            <div className="w-10 h-1 bg-orange-500 rounded-full mb-5" />
            <ul className="flex flex-col gap-4 text-gray-600 text-sm leading-relaxed">
              <li className="flex items-start gap-3">
                <span className="text-orange-500 text-lg mt-0.5">✓</span>
                <span>Share a bike ride with someone traveling the same route — no empty seats, no wasted fuel.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-orange-500 text-lg mt-0.5">✓</span>
                <span>Pay only the bus fare equivalent. The vehicle owner gets compensated fairly for every ride.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-orange-500 text-lg mt-0.5">✓</span>
                <span>Smart route matching connects you with verified co-riders heading your way in seconds.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-orange-500 text-lg mt-0.5">✓</span>
                <span>Built with mobile technologies for real-time tracking, in-app chat, and seamless payments.</span>
              </li>
            </ul>
            <br />
            <Link
              to="/about"
              className="bg-white text-orange-500 px-7 py-3 rounded-full inline-flex items-center gap-2"
            >
              Know More →</Link>
          </div>

        </div>
      </div>
    </section>
  )
}

function Features() {
  const features = [
    { img: '/route.jpg', label: 'Smart Route Detection' },
    { icon: '🔔', label: 'Ride Notifications' },
    { icon: '💬', label: 'In-App Chat' },
    { img: '/money.jpg', label: 'Fare Split' },
    { icon: '🌙', label: 'Night Ride Mode' },
    { icon: '♻️', label: 'Eco Score Tracker' },
  ]
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <span className="text-orange-500 uppercase tracking-widest text-sm">App Features</span>
          <h2 className="text-4xl text-gray-900 mt-2">Packed with Smart Features</h2>
          <p className="text-gray-500 mt-3 max-w-xl mx-auto">
            BikeBuddy is built with mobile technologies to give you the smoothest ride-sharing experience.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {features.map((f, i) => (
            <div key={i} className="flex flex-col items-center text-center bg-orange-50 rounded-2xl p-6 shadow cursor-default">
              {f.img
                ? <img src={f.img} alt={f.label} className="w-10 h-10 object-contain mb-3" />
                : <span className="text-4xl mb-3">{f.icon}</span>
              }
              <p className="text-sm text-gray-700">{f.label}</p>
            </div>
          ))}
        </div>
        
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="font-sans">
      <Navbar />
      <Hero />
      <OurServices />
      <PromoBanner />
      <AppFeatures />
      <Features />
      <Footer />
    </div>
  )
}











