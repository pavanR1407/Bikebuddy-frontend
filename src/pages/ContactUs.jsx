import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function ContactUs() {
  return (
    <div className="font-sans">
      <Navbar />
      <div className="pt-24 pb-20 bg-white min-h-screen">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-start">
          <div>
            <span className="text-orange-500 uppercase tracking-widest text-sm">Get In Touch</span>
            <h2 className="text-4xl text-gray-900 mt-2 mb-4">Contact Us</h2>
            <p className="text-gray-600 mb-8">
              Have questions or feedback? Drop us a message and we'll get back to you shortly.
            </p>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 text-gray-600">
                <span className="text-2xl">📧</span>
                <span>support@bikebuddy.in</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <span className="text-2xl">📞</span>
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-3 text-gray-600">
                <span className="text-2xl">📍</span>
                <span>Chennai, Tamil Nadu, India</span>
              </div>
            </div>
          </div>
          <form className="bg-gray-50 rounded-2xl p-8 shadow flex flex-col gap-4">
            <div className="grid md:grid-cols-2 gap-4">
              <input type="text" placeholder="Your Name" className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              <input type="email" placeholder="Your Email" className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <input type="text" placeholder="Subject" className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            <textarea rows={4} placeholder="Your Message" className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
            <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl transition">
              Send Message</button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  )
}









