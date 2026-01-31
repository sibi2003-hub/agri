'use client'

import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface WeatherLocationMapProps {
  lat: number
  lon: number
  locationName: string
  temperature: number
  rainfall: number
}

const WeatherLocationMap: React.FC<WeatherLocationMapProps> = ({
  lat,
  lon,
  locationName,
  temperature,
  rainfall,
}) => {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainer = useRef<HTMLDivElement>(null)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (!mapContainer.current || initializedRef.current || !lat || !lon) return

    initializedRef.current = true

    // Initialize map
    mapRef.current = L.map(mapContainer.current).setView([lat, lon], 12)

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapRef.current)

    // Custom icon for location marker
    const customIcon = L.divIcon({
      html: `
        <div style="
          background: linear-gradient(135deg, #3b82f6, #06b6d4);
          width: 40px;
          height: 40px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <span style="
            transform: rotate(45deg);
            font-size: 20px;
            color: white;
          ">📍</span>
        </div>
      `,
      className: 'custom-weather-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -40],
    })

    // Add marker with weather info popup
    const marker = L.marker([lat, lon], { icon: customIcon }).addTo(mapRef.current)
    
    const popupContent = `
      <div style="font-family: system-ui, -apple-system, sans-serif; min-width: 200px;">
        <h3 style="margin: 0 0 10px 0; font-size: 16px; font-weight: 600; color: #1f2937;">
          📍 ${locationName}
        </h3>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 24px;">🌡️</span>
            <div>
              <div style="font-size: 12px; color: #6b7280;">Temperature</div>
              <div style="font-size: 18px; font-weight: 600; color: #f97316;">
                ${temperature.toFixed(1)}°C
              </div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 24px;">💧</span>
            <div>
              <div style="font-size: 12px; color: #6b7280;">Rainfall</div>
              <div style="font-size: 18px; font-weight: 600; color: #3b82f6;">
                ${rainfall.toFixed(1)}mm
              </div>
            </div>
          </div>
          <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb;">
            <div style="font-size: 11px; color: #9ca3af;">
              Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}
            </div>
          </div>
        </div>
      </div>
    `
    
    marker.bindPopup(popupContent, {
      maxWidth: 300,
      className: 'weather-popup'
    }).openPopup()

    // Add a circle to show the general area
    L.circle([lat, lon], {
      color: '#3b82f6',
      fillColor: '#60a5fa',
      fillOpacity: 0.2,
      radius: 5000, // 5km radius
    }).addTo(mapRef.current)

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        initializedRef.current = false
      }
    }
  }, [lat, lon, locationName, temperature, rainfall])

  if (!lat || !lon) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-lg">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Location coordinates not available
        </p>
      </div>
    )
  }

  return (
    <>
      <div ref={mapContainer} className="w-full h-full rounded-lg shadow-lg" />
      <style jsx global>{`
        .weather-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        }
        .weather-popup .leaflet-popup-tip {
          background: white;
        }
        .custom-weather-marker {
          background: transparent;
          border: none;
        }
      `}</style>
    </>
  )
}

export default WeatherLocationMap
