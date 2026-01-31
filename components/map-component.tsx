'use client'

import React, { useEffect, useRef } from 'react'
import L from 'leaflet'

interface PesticideShop {
  id: string
  name: string
  address: string
  distance: number
  lat: number
  lon: number
  rating: number
  contact: string
  openHours: string
  available: string[]
}

interface MapComponentProps {
  userLocation: { lat: number; lon: number }
  shops: PesticideShop[]
  selectedShop: PesticideShop | null
  onRouteCalculated?: (routeInfo: {
    distance: number
    duration: number
    steps: Array<{ instruction: string; distance: number; duration: number }>
  } | null) => void
}

const MapComponent: React.FC<MapComponentProps> = ({
  userLocation,
  shops,
  selectedShop,
  onRouteCalculated,
}) => {
  const mapRef = useRef<L.Map | null>(null)
  const mapContainer = useRef<HTMLDivElement>(null)
  const routeLineRef = useRef<L.Polyline | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)
  const initializedRef = useRef(false)

  // Initialize map only once
  useEffect(() => {
    if (!mapContainer.current || initializedRef.current) return

    initializedRef.current = true
    
    mapRef.current = L.map(mapContainer.current).setView(
      [userLocation.lat, userLocation.lon],
      11
    )

    // Add satellite tile layer (default)
    const satelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 19,
    })

    // Add street map tile layer
    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    })

    // Add satellite layer by default
    satelliteLayer.addTo(mapRef.current)

    // Add layer control to switch between satellite and street view
    const baseMaps = {
      'Satellite View': satelliteLayer,
      'Street Map': streetLayer,
    }
    L.control.layers(baseMaps).addTo(mapRef.current)

    // Add user location marker
    const userIcon = L.divIcon({
      html: `<div style="background-color: #3b82f6; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
        <div style="width: 8px; height: 8px; background-color: white; border-radius: 50%;"></div>
      </div>`,
      className: 'user-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    })

    L.marker([userLocation.lat, userLocation.lon], {
      icon: userIcon,
      title: 'Your Location',
    })
      .bindPopup(
        `<div class="text-sm">
          <p class="font-semibold">Your Location</p>
          <p class="text-xs text-gray-600">${userLocation.lat.toFixed(
            4
          )}, ${userLocation.lon.toFixed(4)}</p>
        </div>`
      )
      .addTo(mapRef.current)

    // Add radius circle (20km)
    L.circle([userLocation.lat, userLocation.lon], {
      color: '#3b82f6',
      fillColor: '#3b82f6',
      fillOpacity: 0.1,
      weight: 2,
      radius: 20000,
    }).addTo(mapRef.current)

    // Create layer group for shop markers
    markersRef.current = L.layerGroup().addTo(mapRef.current)
  }, []) // Only run once on mount

  // Update shop markers when shops change
  useEffect(() => {
    if (!mapRef.current || !markersRef.current) return

    // Clear existing shop markers
    markersRef.current.clearLayers()

    // Add shop markers
    shops.forEach((shop) => {
      const shopIcon = L.divIcon({
        html: `<div style="background-color: #10b981; width: 35px; height: 35px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
          🏪
        </div>`,
        className: 'shop-marker',
        iconSize: [35, 35],
        iconAnchor: [17.5, 17.5],
      })

      const marker = L.marker([shop.lat, shop.lon], {
        icon: shopIcon,
        title: shop.name,
      })

      marker.bindPopup(
        `<div class="w-48">
          <p class="font-semibold text-sm">${shop.name}</p>
          <p class="text-xs text-gray-600 mb-2">${shop.address}</p>
          <div class="flex gap-2 mb-2">
            <span class="text-xs bg-gray-100 px-2 py-1 rounded">⭐ ${shop.rating}</span>
            <span class="text-xs bg-gray-100 px-2 py-1 rounded">${shop.distance} km</span>
          </div>
          <p class="text-xs"><strong>Hours:</strong> ${shop.openHours}</p>
          <p class="text-xs"><strong>Contact:</strong> ${shop.contact}</p>
        </div>`,
        { maxWidth: 200 }
      )

      marker.addTo(markersRef.current!)
    })
  }, [shops])

  // Handle route drawing when shop is selected
  useEffect(() => {
    if (!mapRef.current) return

    // Draw route to selected shop using OSRM for realistic road directions
    if (selectedShop && mapRef.current) {
      // Remove previous route line if exists
      if (routeLineRef.current) {
        mapRef.current.removeLayer(routeLineRef.current)
      }

      // Fetch route from OSRM (Open Source Routing Machine)
      const fetchRoute = async () => {
        try {
          const response = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${userLocation.lon},${userLocation.lat};${selectedShop.lon},${selectedShop.lat}?overview=full&geometries=geojson&steps=true`
          )
          const data = await response.json()

          if (data.code === 'Ok' && data.routes && data.routes[0]) {
            const route = data.routes[0]
            const coordinates = route.geometry.coordinates.map((coord: number[]) => [coord[1], coord[0]])
            const distanceKm = (route.distance / 1000).toFixed(2)
            const durationMin = Math.round(route.duration / 60)

            // Extract turn-by-turn instructions
            const steps = route.legs[0].steps.map((step: any) => ({
              instruction: step.maneuver.instruction || 'Continue',
              distance: (step.distance / 1000).toFixed(2),
              duration: Math.round(step.duration / 60)
            }))

            // Send route info to parent component
            if (onRouteCalculated) {
              onRouteCalculated({
                distance: parseFloat(distanceKm),
                duration: durationMin,
                steps: steps
              })
            }

            // Create route line with actual road path
            const routeLine = L.polyline(coordinates, {
              color: '#2563eb',
              weight: 5,
              opacity: 0.8,
            })

            // Add popup with route details
            routeLine.bindPopup(
              `<div class="text-sm max-w-xs">
                <p class="font-semibold mb-2">🚗 Route to ${selectedShop.name}</p>
                <div class="space-y-1">
                  <p class="text-xs"><strong>Distance:</strong> ${distanceKm} km</p>
                  <p class="text-xs"><strong>Duration:</strong> ~${durationMin} min</p>
                  <p class="text-xs text-blue-600 mt-2">📍 Following roads</p>
                </div>
                <div class="mt-2 pt-2 border-t">
                  <p class="text-xs text-gray-600">Click markers for details</p>
                </div>
              </div>`,
              { offset: [0, -10], maxWidth: 250 }
            )

            routeLine.addTo(mapRef.current!)
            routeLineRef.current = routeLine

            // Zoom to show the entire route
            mapRef.current!.fitBounds(routeLine.getBounds(), { padding: [50, 50] })

            // Add route start and end markers with custom styling
            const startIcon = L.divIcon({
              html: `<div style="background-color: #22c55e; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">A</div>`,
              className: 'route-marker',
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            })

            const endIcon = L.divIcon({
              html: `<div style="background-color: #ef4444; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; font-size: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">B</div>`,
              className: 'route-marker',
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            })

            L.marker([userLocation.lat, userLocation.lon], { icon: startIcon })
              .bindPopup('<div class="text-xs"><strong>Start:</strong> Your Location</div>')
              .addTo(mapRef.current!)

            L.marker([selectedShop.lat, selectedShop.lon], { icon: endIcon })
              .bindPopup(`<div class="text-xs"><strong>Destination:</strong> ${selectedShop.name}</div>`)
              .addTo(mapRef.current!)
          }
        } catch (error) {
          console.error('Error fetching route:', error)
          // Fallback to straight line if routing fails
          const routeLine = L.polyline(
            [
              [userLocation.lat, userLocation.lon],
              [selectedShop.lat, selectedShop.lon],
            ],
            {
              color: '#ef4444',
              weight: 4,
              opacity: 0.7,
              dashArray: '10, 10',
            }
          )
          routeLine.bindPopup(
            `<div class="text-sm">
              <p class="font-semibold">Route to ${selectedShop.name}</p>
              <p class="text-xs text-gray-600">Distance: ${selectedShop.distance} km</p>
              <p class="text-xs text-yellow-600 mt-1">⚠️ Showing direct route</p>
            </div>`
          )
          routeLine.addTo(mapRef.current!)
          routeLineRef.current = routeLine
        }
      }

      fetchRoute()
    } else if (!selectedShop && routeLineRef.current && mapRef.current) {
      // Clear route when no shop is selected
      mapRef.current.removeLayer(routeLineRef.current)
      routeLineRef.current = null
      // Clear route info
      if (onRouteCalculated) {
        onRouteCalculated(null)
      }
    }
  }, [selectedShop]) // Only depend on selectedShop for route updates

  return <div ref={mapContainer} style={{ height: '100%', width: '100%' }} />
}

export default MapComponent
