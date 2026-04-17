import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const [visible, setVisible] = useState(true)
  const [lastY, setLastY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY
      if (currentY <= 10) {
        setVisible(true)
      } else if (currentY > lastY) {
        setVisible(false) // scrolling down — hide
      } else {
        setVisible(true)  // scrolling up — show
      }
      setLastY(currentY)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastY])

  return (
    <nav
      className="fixed top-0 w-full z-50 bg-white transition-transform duration-300"
      style={{ transform: visible ? 'translateY(0)' : 'translateY(-100%)' }}
    >
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center">
        {/* Logo */}
        <Link to="/" className="text-2xl shrink-0">
          <span className="text-black">Bike</span><span className="text-orange-500">Buddy</span>
        </Link>

        {/* Nav links */}
        <ul className="hidden md:flex items-center gap-10 text-gray-700 font-medium text-sm ml-auto">
          <li><Link to="/about" className="hover:text-orange-500 transition">About Us</Link></li>
          <li><Link to="/why-choose-us" className="hover:text-orange-500 transition">Why Choose Us</Link></li>
          <li><Link to="/safety" className="hover:text-orange-500 transition">Safety</Link></li>
          <li><Link to="/contact" className="hover:text-orange-500 transition">Contact Us</Link></li>
        </ul>
      </div>
    </nav>
  )
}


