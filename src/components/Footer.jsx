import { Link } from 'react-router-dom'

const XIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
)

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
  </svg>
)

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
)

export default function Footer() {
  return (
    <footer className="bg-white py-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-orange-50 rounded-3xl px-10 py-12">
          <div className="grid md:grid-cols-4 gap-10 mb-10">

          {/* Brand */}
          <div>
            <span className="text-2xl text-gray-900">
              Bike<span className="text-orange-500">Buddy</span>
            </span>
            <p className="text-sm leading-relaxed mt-3 text-gray-500">
              A smart ride-sharing app connecting commuters on the same route. Ride together, save together.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-gray-900 text-sm uppercase tracking-widest mb-4">Quick Links</h4>
            <ul className="flex flex-col gap-3 text-sm">
              <li><Link to="/about" className="hover:text-orange-500 transition">About Us</Link></li>
              <li><Link to="/why-choose-us" className="hover:text-orange-500 transition">Why Choose Us</Link></li>
              <li><Link to="/safety" className="hover:text-orange-500 transition">Safety</Link></li>
              <li><Link to="/contact" className="hover:text-orange-500 transition">Contact Us</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-gray-900 text-sm uppercase tracking-widest mb-4">Services</h4>
            <ul className="flex flex-col gap-3 text-sm">
              <li className="hover:text-orange-500 transition cursor-default">Bike Sharing</li>


            </ul>
          </div>

          {/* Connect With Us */}
          <div>
            <h4 className="text-gray-900 text-sm uppercase tracking-widest mb-4">Connect With Us</h4>
            <div className="flex flex-row gap-4 items-center">
              <a href="https://x.com" target="_blank" rel="noreferrer"
                className="flex items-center gap-3 hover:text-orange-500 transition group">
                <span className="w-9 h-9 bg-gray-200 group-hover:bg-orange-500 group-hover:text-white rounded-full flex items-center justify-center transition">
                  <XIcon />
                </span>
                
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer"
                className="flex items-center gap-3 hover:text-orange-500 transition group">
                <span className="w-9 h-9 bg-gray-200 group-hover:bg-orange-500 group-hover:text-white rounded-full flex items-center justify-center transition">
                  <InstagramIcon />
                </span>
                
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer"
                className="flex items-center gap-3 hover:text-orange-500 transition group">
                <span className="w-9 h-9 bg-gray-200 group-hover:bg-orange-500 group-hover:text-white rounded-full flex items-center justify-center transition">
                  <LinkedInIcon />
                </span>
              
              </a>
            </div>
          </div>

        </div>

        <div className="border-t border-orange-200 pt-6 text-center text-sm text-gray-500">
          © 2026 BikeBuddy. All rights reserved. 
        </div>
        </div>
      </div>
    </footer>
  )
}


