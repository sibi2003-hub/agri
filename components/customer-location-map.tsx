'use client'

import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface CustomerLocation {
  location: string
  lat: number
  lon: number
  volume: string
  avgPrice: number
  buyers?: number
}

interface CustomerLocationMapProps {
  customers: CustomerLocation[]
  title?: string
}

// Coordinates for major Indian cities/regions
const LOCATION_COORDINATES: Record<string, { lat: number; lon: number }> = {
  // North Region
  "Punjab": { lat: 31.1471, lon: 75.3412 },
  "Haryana": { lat: 29.0588, lon: 76.0856 },
  "Uttar Pradesh": { lat: 26.8467, lon: 80.9462 },
  "Delhi": { lat: 28.7041, lon: 77.1025 },
  "Jammu & Kashmir": { lat: 33.2778, lon: 75.3412 },
  "Himachal Pradesh": { lat: 31.7433, lon: 77.1205 },
  "Uttarakhand": { lat: 30.0668, lon: 79.0193 },
  
  // East Region
  "West Bengal": { lat: 24.1361, lon: 88.2381 },
  "Bihar": { lat: 25.0961, lon: 85.3131 },
  "Jharkhand": { lat: 23.6102, lon: 85.2799 },
  "Odisha": { lat: 20.9517, lon: 85.0985 },
  "Assam": { lat: 26.1445, lon: 91.7362 },
  "Sikkim": { lat: 27.5330, lon: 88.5122 },
  "Arunachal Pradesh": { lat: 28.2180, lon: 92.9629 },
  
  // South Region
  "Karnataka": { lat: 15.3173, lon: 75.7139 },
  "Tamil Nadu": { lat: 11.8604, lon: 79.8193 },
  "Kerala": { lat: 10.8505, lon: 76.2711 },
  "Andhra Pradesh": { lat: 15.2993, lon: 78.6119 },
  "Telangana": { lat: 18.1124, lon: 79.0193 },
  "Puducherry": { lat: 12.0657, lon: 79.8711 },
  
  // West Region
  "Maharashtra": { lat: 19.7515, lon: 75.7139 },
  "Gujarat": { lat: 22.2587, lon: 71.1924 },
  "Rajasthan": { lat: 27.0238, lon: 74.2179 },
  "Madhya Pradesh": { lat: 22.9375, lon: 78.6553 },
  "Goa": { lat: 15.3004, lon: 73.8607 },
  "Dadra & Nagar Haveli": { lat: 20.1809, lon: 73.0243 },
  
  // Central Region
  "Chhattisgarh": { lat: 21.2787, lon: 81.8661 },
}

const CustomerLocationMap: React.FC<CustomerLocationMapProps> = ({ customers, title = "Customer Locations" }) => {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainer = useRef<HTMLDivElement>(null)
  const initializedRef = useRef(false)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapContainer.current || initializedRef.current || customers.length === 0) return

    initializedRef.current = true

    // Calculate bounds
    const lats = customers.map(c => c.lat)
    const lons = customers.map(c => c.lon)
    const center = [
      (Math.max(...lats) + Math.min(...lats)) / 2,
      (Math.max(...lons) + Math.min(...lons)) / 2
    ]

    // Initialize map
    mapRef.current = L.map(mapContainer.current).setView(center as L.LatLngExpression, 5)

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapRef.current)

    // Add markers for each customer location
    customers.forEach((customer) => {
      const priceColor = customer.avgPrice > 230 ? '#ef4444' : customer.avgPrice > 220 ? '#f97316' : '#22c55e'
      
      const customIcon = L.divIcon({
        html: `
          <div style="
            background: linear-gradient(135deg, ${priceColor}, #0ea5e9);
            width: 50px;
            height: 50px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid white;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 14px;
            color: white;
          ">
            <span style="
              transform: rotate(45deg);
            ">${customer.volume.split(' ')[0]}</span>
          </div>
        `,
        className: 'custom-location-marker',
        iconSize: [50, 50],
        iconAnchor: [25, 50],
        popupAnchor: [0, -50],
      })

      const marker = L.marker([customer.lat, customer.lon], { icon: customIcon }).addTo(mapRef.current!)
      
      const popupContent = `
        <div style="font-family: system-ui, -apple-system, sans-serif; min-width: 220px;">
          <h3 style="margin: 0 0 10px 0; font-size: 16px; font-weight: 600; color: #1f2937;">
            📍 ${customer.location}
          </h3>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 18px;">📦</span>
              <div>
                <div style="font-size: 12px; color: #6b7280;">Volume</div>
                <div style="font-size: 16px; font-weight: 600; color: #3b82f6;">
                  ${customer.volume}
                </div>
              </div>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 18px;">💰</span>
              <div>
                <div style="font-size: 12px; color: #6b7280;">Avg Price</div>
                <div style="font-size: 16px; font-weight: 600; color: #059669;">
                  ₹${customer.avgPrice.toFixed(2)}/unit
                </div>
              </div>
            </div>
            ${customer.buyers ? `
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 18px;">👥</span>
              <div>
                <div style="font-size: 12px; color: #6b7280;">Buyers</div>
                <div style="font-size: 16px; font-weight: 600; color: #7c3aed;">
                  ${customer.buyers}
                </div>
              </div>
            </div>
            ` : ''}
            <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb;">
              <div style="font-size: 11px; color: #9ca3af;">
                Lat: ${customer.lat.toFixed(4)}, Lon: ${customer.lon.toFixed(4)}
              </div>
            </div>
          </div>
        </div>
      `
      
      marker.bindPopup(popupContent)
      markersRef.current.push(marker)
    })

    // Fit bounds to show all markers
    if (markersRef.current.length > 0) {
      const group = new L.FeatureGroup(markersRef.current)
      mapRef.current.fitBounds(group.getBounds().pad(0.1))
    }

    return () => {
      // Cleanup on unmount
      markersRef.current.forEach(marker => marker.remove())
    }
  }, [customers])

  return (
    <div className="w-full h-full">
      <div ref={mapContainer} style={{ width: '100%', height: '100%', borderRadius: '8px' }} />
    </div>
  )
}

export default CustomerLocationMap
export type { CustomerLocation }
export { LOCATION_COORDINATES }
