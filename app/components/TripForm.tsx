'use client'

import { useState } from 'react'
import type { TripFormData } from './TripPlanner'

const INTERESTS = [
  { id: 'food', label: 'Food & Dining' },
  { id: 'culture', label: 'Culture & Art' },
  { id: 'nature', label: 'Nature & Outdoors' },
  { id: 'nightlife', label: 'Nightlife' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'hidden_gems', label: 'Hidden Gems' },
]

const PACE_OPTIONS = [
  { value: 'relaxed', label: 'Relaxed', desc: '1–2 activities per day' },
  { value: 'moderate', label: 'Moderate', desc: '3–4 activities per day' },
  { value: 'packed', label: 'Packed', desc: '5+ activities per day' },
]

interface Props {
  onSubmit: (data: TripFormData) => void
  loading: boolean
  error: string | null
}

export default function TripForm({ onSubmit, loading, error }: Props) {
  const [destination, setDestination] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [hotel, setHotel] = useState('')
  const [attractions, setAttractions] = useState([''])
  const [pace, setPace] = useState('moderate')
  const [interests, setInterests] = useState<string[]>([])

  function addAttraction() {
    if (attractions.length < 5) setAttractions([...attractions, ''])
  }

  function removeAttraction(index: number) {
    setAttractions(attractions.filter((_, i) => i !== index))
  }

  function updateAttraction(index: number, value: string) {
    const updated = [...attractions]
    updated[index] = value
    setAttractions(updated)
  }

  function toggleInterest(id: string) {
    setInterests(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({ destination, startDate, endDate, hotel, attractions, pace, interests })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10">

      <section>
        <h2 className="text-xs font-semibold tracking-widest text-rose-400 uppercase mb-4">
          Where & When
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Destination city</label>
            <input
              type="text"
              value={destination}
              onChange={e => setDestination(e.target.value)}
              placeholder="e.g. Tokyo, Japan"
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Start date</label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">End date</label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              required
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Hotel / accommodation address
            </label>
            <input
              type="text"
              value={hotel}
              onChange={e => setHotel(e.target.value)}
              placeholder="e.g. 1-1-1 Omotesando, Shibuya City"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
            />
          </div>
        </div>
      </section>

      <div className="border-t border-gray-100" />

      <section>
        <h2 className="text-xs font-semibold tracking-widest text-rose-400 uppercase mb-4">
          Must-See Attractions
        </h2>
        <p className="text-sm text-gray-500 mb-4">Add up to 5 places you definitely want to visit.</p>
        <div className="space-y-3">
          {attractions.map((value, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#ffe9ec] text-rose-500 text-xs font-semibold flex items-center justify-center">
                {i + 1}
              </span>
              <input
                type="text"
                value={value}
                onChange={e => updateAttraction(i, e.target.value)}
                placeholder={`Attraction ${i + 1}`}
                className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-transparent transition"
              />
              {attractions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeAttraction(i)}
                  className="flex-shrink-0 w-8 h-8 rounded-full text-gray-400 hover:text-red-400 hover:bg-red-50 flex items-center justify-center transition text-lg leading-none"
                  aria-label="Remove attraction"
                >
                  &times;
                </button>
              )}
            </div>
          ))}
        </div>
        {attractions.length < 5 && (
          <button
            type="button"
            onClick={addAttraction}
            className="mt-3 flex items-center gap-1.5 text-sm text-rose-400 hover:text-rose-600 font-medium transition"
          >
            <span className="text-lg leading-none">+</span> Add another
          </button>
        )}
      </section>

      <div className="border-t border-gray-100" />

      <section>
        <h2 className="text-xs font-semibold tracking-widest text-rose-400 uppercase mb-4">Travel Pace</h2>
        <div className="grid grid-cols-3 gap-3">
          {PACE_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => setPace(option.value)}
              className={`rounded-xl border-2 px-4 py-4 text-left transition ${
                pace === option.value
                  ? 'border-rose-400 bg-[#ffe9ec]'
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
            >
              <div className={`text-sm font-semibold ${pace === option.value ? 'text-rose-700' : 'text-gray-800'}`}>
                {option.label}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{option.desc}</div>
            </button>
          ))}
        </div>
      </section>

      <div className="border-t border-gray-100" />

      <section>
        <h2 className="text-xs font-semibold tracking-widest text-rose-400 uppercase mb-4">Main Interests</h2>
        <p className="text-sm text-gray-500 mb-4">Select everything that appeals to you.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {INTERESTS.map(item => {
            const selected = interests.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleInterest(item.id)}
                className={`rounded-xl border-2 px-4 py-3 text-sm font-medium text-left transition ${
                  selected
                    ? 'border-rose-400 bg-[#ffe9ec] text-rose-700'
                    : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </section>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-100 px-5 py-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-rose-500 hover:bg-rose-600 active:bg-rose-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-base py-4 transition shadow-lg shadow-rose-200 hover:shadow-rose-300"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-3">
              <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              Building your itinerary…
            </span>
          ) : 'Plan my trip'}
        </button>
      </div>

    </form>
  )
}
