import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const ROUTE_1 = { start: [13.0827, 80.2707], end: [13.0569, 80.2425] } // CentralT.Nagar
const ROUTE_2 = { start: [13.0358, 80.2618], end: [13.1067, 80.2206] } // AdyarAmbattur

export default function MapBackground() {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)

  useEffect(() => {
    if (mapInstance.current) return

    const map = L.map(mapRef.current, {
      center: [13.0698, 80.2566],
      zoom: 13,
      zoomControl: false,
      scrollWheelZoom: false,
      dragging: false,
      doubleClickZoom: false,
      attributionControl: false,
      keyboard: false,
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(map)

    // Route lines
    L.polyline([ROUTE_1.start, ROUTE_1.end], {
      color: '#3b82f6', weight: 3, opacity: 0.6, dashArray: '8,6', lineCap: 'round'
    }).addTo(map)

    L.polyline([ROUTE_2.start, ROUTE_2.end], {
      color: '#f97316', weight: 3, opacity: 0.6, dashArray: '8,6', lineCap: 'round'
    }).addTo(map)

    // ── Blue moving dot on Route 1 ──
    const blueDot = L.divIcon({
      className: '',
      html: `<div style="width:14px;height:14px;background:#3b82f6;border:2.5px solid white;border-radius:50%;box-shadow:0 0 8px #3b82f6"></div>`,
      iconAnchor: [7, 7],
    })
    const dot1 = L.marker(ROUTE_1.start, { icon: blueDot }).addTo(map)
    let p1 = 0
    const animateDot = () => {
      p1 = (p1 + 0.003) % 1
      dot1.setLatLng([
        ROUTE_1.start[0] + (ROUTE_1.end[0] - ROUTE_1.start[0]) * p1,
        ROUTE_1.start[1] + (ROUTE_1.end[1] - ROUTE_1.start[1]) * p1,
      ])
      requestAnimationFrame(animateDot)
    }
    animateDot()

    // ── Bike icon moving on Route 2 ──
    const bikeIcon = L.divIcon({
      className: '',
      html: `
        <div style="font-size:22px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));transform:scaleX(-1)">🏍️</div>
      `,
      iconAnchor: [11, 11],
    })
    const bike = L.marker(ROUTE_2.start, { icon: bikeIcon }).addTo(map)
    let p2 = 0
    const animateBike = () => {
      p2 = (p2 + 0.002) % 1
      const lat = ROUTE_2.start[0] + (ROUTE_2.end[0] - ROUTE_2.start[0]) * p2
      const lng = ROUTE_2.start[1] + (ROUTE_2.end[1] - ROUTE_2.start[1]) * p2
      bike.setLatLng([lat, lng])
      requestAnimationFrame(animateBike)
    }
    animateBike()

    mapInstance.current = map
  }, [])

  return (
    <div
      ref={mapRef}
      className="absolute inset-0 w-full h-full"
      style={{ opacity: 0.45 }}
    />
  )
}



