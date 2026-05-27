'use client'

import { useState } from 'react'
import TripForm from './TripForm'
import ItineraryView from './ItineraryView'
import BearLogo from './BearLogo'

export interface TripFormData {
  destination: string
  startDate: string
  endDate: string
  hotel: string
  attractions: string[]
  pace: string
  interests: string[]
}

export interface Stop {
  id: string
  name: string
  address: string
  time: string
  duration_minutes: number
  type: 'attraction' | 'restaurant' | 'transit'
  description: string
}

export interface DayPlan {
  day: number
  date: string
  stops: Stop[]
}

function enrichStops(raw: unknown[]): DayPlan[] {
  return (raw as DayPlan[]).map((day) => ({
    ...day,
    stops: day.stops.map((stop) => ({
      ...stop,
      id: stop.id ?? Math.random().toString(36).slice(2, 10),
    })),
  }))
}

export default function TripPlanner() {
  const [loading, setLoading] = useState(false)
  const [itinerary, setItinerary] = useState<DayPlan[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tripData, setTripData] = useState<TripFormData | null>(null)
  const [tripId, setTripId] = useState<string | null>(null)
  const [shareId, setShareId] = useState<string | null>(null)

  async function handleSubmit(data: TripFormData) {
    setLoading(true)
    setItinerary(null)
    setError(null)
    setTripData(data)

    try {
      const res = await fetch('/api/generate-itinerary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok || json.error) {
        setError(json.error ?? 'Something went wrong. Please try again.')
        return
      }

      const enriched = enrichStops(json.itinerary)
      setItinerary(enriched)

      // Save to Supabase (fire and forget — don't block UI on this)
      fetch('/api/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination: data.destination,
          startDate: data.startDate,
          endDate: data.endDate,
          formData: data,
          itinerary: enriched,
        }),
      })
        .then((r) => r.json())
        .then(({ id, shareId: sid }) => {
          if (id) setTripId(id)
          if (sid) setShareId(sid)
        })
        .catch(() => {
          // Supabase not configured — share/save features unavailable
        })
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (itinerary && tripData) {
    return (
      <ItineraryView
        itinerary={itinerary}
        destination={tripData.destination}
        startDate={tripData.startDate}
        endDate={tripData.endDate}
        formData={tripData}
        tripId={tripId}
        shareId={shareId}
        onReset={() => {
          setItinerary(null)
          setError(null)
          setTripId(null)
          setShareId(null)
        }}
      />
    )
  }

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-gray-100 px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center gap-2.5">
          <BearLogo size="md" />
          <span className="font-semibold text-gray-900 text-lg tracking-tight">AgentOso</span>
        </div>
      </header>

      <section className="max-w-3xl mx-auto px-6 pt-14 pb-8">
        <p className="text-xs font-semibold tracking-widest text-rose-400 uppercase mb-3">
          Your personal trip assistant
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-light text-gray-900 leading-tight tracking-tight mb-4">
          Plan your perfect trip.
        </h1>
        <p className="text-lg text-gray-500 max-w-xl leading-relaxed">
          Tell us where you&apos;re headed, your pace, and what excites you — we&apos;ll build a day-by-day itinerary tailored to you.
        </p>
      </section>

      <section className="max-w-3xl mx-auto px-6 pb-20">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 sm:p-10">
          <TripForm onSubmit={handleSubmit} loading={loading} error={error} />
        </div>
      </section>
    </main>
  )
}
