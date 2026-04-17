export default function ServicesScene() {
  return (
    <section className="w-full py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-14">
          <h2 className="text-3xl text-gray-900">Our Services</h2>
          <div className="w-12 h-1 bg-orange-500 mt-2 rounded-full" />
        </div>

        <div className="flex flex-col md:flex-row items-end justify-center gap-16">
          {/* Bike */}
          <div className="flex flex-col items-center gap-4">
            <img src="/bike.jpg" alt="Bike Sharing"
              className="w-96 h-64 object-contain hover:scale-105 transition-transform duration-300" />
            <p className="text-2xl text-gray-900">Bike Sharing</p>
            <p className="text-gray-500 text-sm text-center max-w-xs">Share a bike ride on your route and split the fare.</p>
          </div>
        </div>
      </div>
    </section>
  )
}








