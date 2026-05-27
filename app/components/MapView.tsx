'use client'

import { useEffect, useRef, useState } from 'react'
import { setOptions, importLibrary } from '@googlemaps/js-api-loader'
import type { DayPlan } from './TripPlanner'

const DAY_COLORS = [
  '#f43f5e', // rose
  '#3b82f6', // blue
  '#22c55e', // green
  '#f59e0b', // amber
  '#a855f7', // purple
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#84cc16', // lime
]

interface MarkerInfo {
  lat: number
  lng: number
  dayIndex: number
  stopNum: number
  name: string
  time: string
  description: string
}

function buildPinSvg(label: string, color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="38" viewBox="0 0 30 38">
    <path d="M15 0C6.716 0 0 6.716 0 15c0 11.25 15 23 15 23S30 26.25 30 15C30 6.716 23.284 0 15 0z" fill="${color}" stroke="white" stroke-width="1.5"/>
    <text x="15" y="20" text-anchor="middle" font-family="-apple-system,sans-serif" font-weight="700" font-size="12" fill="white">${label}</text>
  </svg>`
}

export default function MapView({
  itinerary,
  activeDay,
}: {
  itinerary: DayPlan[]
  activeDay: number
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<google.maps.Map | null>(null)
  const markersDataRef = useRef<MarkerInfo[]>([])
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const isInitialized = useRef(false)

  // Initialize map and geocode all stops once
  useEffect(() => {
    if (isInitialized.current || !containerRef.current) return
    isInitialized.current = true

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ''
    setOptions({ key: apiKey, v: 'weekly' })

    Promise.all([
      importLibrary('maps'),
      importLibrary('geocoding'),
      importLibrary('marker'),
      importLibrary('core'),
    ]).then(async ([mapsLib, geocodingLib, markerLib, coreLib]) => {
      if (!containerRef.current) return

      const { Map, InfoWindow } = mapsLib
      const { Geocoder } = geocodingLib
      const { Marker } = markerLib
      const { LatLngBounds, Size, Point } = coreLib

      const map = new Map(containerRef.current, {
        zoom: 12,
        center: { lat: 0, lng: 0 },
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_CENTER },
      })
      mapRef.current = map

      const infoWindow = new InfoWindow()
      infoWindowRef.current = infoWindow

      const geocoder = new Geocoder()

      // Collect all non-transit stops with their day/stop indices
      const toGeocode = itinerary.flatMap((day, dayIndex) => {
        let stopNum = 0
        return day.stops
          .filter((s) => s.type !== 'transit')
          .map((stop) => ({ stop, dayIndex, stopNum: ++stopNum }))
      })

      // Geocode all stops in parallel
      const results = await Promise.all(
        toGeocode.map(async ({ stop, dayIndex, stopNum }) => {
          try {
            const res = await geocoder.geocode({ address: stop.address })
            if (res.results[0]) {
              const loc = res.results[0].geometry.location
              return {
                lat: loc.lat(),
                lng: loc.lng(),
                dayIndex,
                stopNum,
                name: stop.name,
                time: stop.time,
                description: stop.description,
              } satisfies MarkerInfo
            }
          } catch {
            // skip stops that fail to geocode
          }
          return null
        })
      )

      const valid = results.filter((r): r is MarkerInfo => r !== null)
      markersDataRef.current = valid

      const bounds = new LatLngBounds()

      valid.forEach((m) => {
        const color = DAY_COLORS[m.dayIndex % DAY_COLORS.length]
        const svgUrl = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(buildPinSvg(String(m.stopNum), color))}`

        const marker = new Marker({
          position: { lat: m.lat, lng: m.lng },
          map,
          icon: {
            url: svgUrl,
            scaledSize: new Size(30, 38),
            anchor: new Point(15, 38),
          },
          title: m.name,
        })

        marker.addListener('click', () => {
          infoWindow.setContent(
            `<div style="font-family:-apple-system,BlinkMacSystemFont,sans-serif;max-width:220px;padding:2px 0">
              <p style="font-weight:700;font-size:14px;margin:0 0 3px;color:#111">${m.name}</p>
              <p style="font-size:11px;color:#888;margin:0 0 8px">${m.time}</p>
              <p style="font-size:12px;color:#555;line-height:1.5;margin:0">${m.description}</p>
            </div>`
          )
          infoWindow.open(map, marker)
        })

        bounds.extend({ lat: m.lat, lng: m.lng })
      })

      if (valid.length > 0) {
        map.fitBounds(bounds, 60)
      }

      setStatus('ready')
    }).catch(() => setStatus('error'))
  }, [itinerary])

  // Pan/zoom to active day's pins when day changes
  useEffect(() => {
    if (!mapRef.current || markersDataRef.current.length === 0) return

    const dayMarkers = markersDataRef.current.filter((m) => m.dayIndex === activeDay)
    if (dayMarkers.length === 0) return

    importLibrary('core').then(({ LatLngBounds }) => {
      const bounds = new LatLngBounds()
      dayMarkers.forEach((m) => bounds.extend({ lat: m.lat, lng: m.lng }))
      mapRef.current?.fitBounds(bounds, 80)
    })
  }, [activeDay])

  return (
    <div className="relative w-full h-full bg-gray-100">
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 z-10 bg-gray-50">
          <div className="w-6 h-6 rounded-full border-2 border-rose-400 border-t-transparent animate-spin" />
          <p className="text-xs text-gray-400 tracking-wide">Mapping your stops…</p>
        </div>
      )}
      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-gray-50">
          <p className="text-sm text-gray-400">Map unavailable</p>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
