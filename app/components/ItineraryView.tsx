'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import type { DayPlan, Stop, TripFormData } from './TripPlanner'
import MapView from './MapView'
import BearLogo from './BearLogo'

interface Props {
  itinerary: DayPlan[]
  destination: string
  startDate: string
  endDate: string
  formData?: TripFormData
  tripId?: string | null
  shareId?: string | null
  initialNotes?: Record<string, string>
  readonly?: boolean
  onReset?: () => void
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatDateRange(s: string, e: string) {
  const start = new Date(s + 'T12:00:00')
  const end = new Date(e + 'T12:00:00')
  const opts: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric' }
  if (start.getFullYear() === end.getFullYear()) {
    return `${start.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', { ...opts, year: 'numeric' })}`
  }
  return `${start.toLocaleDateString('en-US', { ...opts, year: 'numeric' })} – ${end.toLocaleDateString('en-US', { ...opts, year: 'numeric' })}`
}

function formatDayFull(d: string) {
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  })
}

function formatTabLabel(d: string) {
  const date = new Date(d + 'T12:00:00')
  return {
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }
}

function enrichStop(stop: Omit<Stop, 'id'>): Stop {
  return { ...stop, id: (stop as Stop).id ?? Math.random().toString(36).slice(2, 10) }
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function IconBuilding() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm3 1h2v2H7V5zm0 4h2v2H7V9zm0 4h2v2H7v-2zm4-8h2v2h-2V5zm0 4h2v2h-2V9zm0 4h2v2h-2v-2z" clipRule="evenodd" />
    </svg>
  )
}

function IconFork() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
      <path d="M3 3a1 1 0 000 2h1v1a1 1 0 002 0V5h1a1 1 0 000-2H3zm3 9V8.236A3.001 3.001 0 005 14h1v3a1 1 0 002 0v-3h1a3 3 0 00-1-5.764V12H6zm7-9a1 1 0 00-1 1v5.586l-.707.707A1 1 0 0014 12h1v5a1 1 0 002 0V3a1 1 0 00-1-1h-2z" />
    </svg>
  )
}

function IconWalk() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
  )
}

function IconArrowLeft() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
      <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
    </svg>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TransitRow({ stop }: { stop: Stop }) {
  return (
    <div className="flex items-center gap-4 py-2 my-0.5">
      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center">
        <div className="text-gray-300"><IconWalk /></div>
      </div>
      <div className="flex items-center gap-2 text-xs text-gray-400 flex-1 min-w-0">
        <div className="flex-1 border-t border-dashed border-gray-200" />
        <span className="whitespace-nowrap flex-shrink-0">{stop.name} · {stop.duration_minutes} min</span>
        <div className="flex-1 border-t border-dashed border-gray-200" />
      </div>
    </div>
  )
}

interface StopCardProps {
  stop: Stop
  note: string
  readonly: boolean
  onRemove?: () => void
  onNoteChange?: (text: string) => void
}

function StopCard({ stop, note, readonly, onRemove, onNoteChange }: StopCardProps) {
  const isRestaurant = stop.type === 'restaurant'
  const [noteOpen, setNoteOpen] = useState(!!note)

  return (
    <div className="relative flex gap-4 pb-5 last:pb-0">
      {/* Icon dot */}
      <div className="relative z-10 flex-shrink-0 mt-1">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center ring-4 ring-white ${isRestaurant ? 'bg-[#ffe9ec] text-rose-400' : 'bg-[#ffe9ec] text-rose-500'}`}>
          {isRestaurant ? <IconFork /> : <IconBuilding />}
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-gray-400 tabular-nums">{stop.time}</span>
          <span className="text-gray-200 text-xs">·</span>
          <span className="text-xs text-gray-400">{stop.duration_minutes} min</span>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-[0_1px_6px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.09)] transition-shadow duration-300 group relative">
          {/* Remove button */}
          {!readonly && onRemove && (
            <button
              onClick={onRemove}
              title="Remove stop"
              className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-gray-300 hover:text-rose-400 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all duration-150"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" />
              </svg>
            </button>
          )}

          <div className="flex items-start justify-between gap-3 mb-1 pr-5">
            <h3 className="font-serif text-base font-semibold text-gray-900 leading-snug">{stop.name}</h3>
            <span className={`flex-shrink-0 mt-0.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${isRestaurant ? 'bg-[#ffe9ec] text-rose-400' : 'bg-[#ffe9ec] text-rose-500'}`}>
              {stop.type}
            </span>
          </div>
          <p className="text-xs text-gray-400 mb-3 leading-snug">{stop.address}</p>
          <p className="text-sm text-gray-600 leading-relaxed">{stop.description}</p>

          {/* Notes */}
          {readonly ? (
            note ? (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">{note}</p>
              </div>
            ) : null
          ) : (
            <div className="mt-3 pt-3 border-t border-gray-100">
              {noteOpen ? (
                <textarea
                  value={note}
                  onChange={(e) => onNoteChange?.(e.target.value)}
                  placeholder="Add a note for this stop…"
                  rows={2}
                  className="w-full text-xs text-gray-500 placeholder-gray-300 resize-none border-none outline-none bg-transparent leading-relaxed"
                />
              ) : (
                <button
                  onClick={() => setNoteOpen(true)}
                  className="text-xs text-gray-300 hover:text-gray-400 transition-colors duration-150"
                >
                  + Add note
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ItineraryView({
  itinerary,
  destination,
  startDate,
  endDate,
  formData,
  tripId: initialTripId,
  shareId: initialShareId,
  initialNotes = {},
  readonly = false,
  onReset,
}: Props) {
  const [activeDay, setActiveDay] = useState(0)
  const [days, setDays] = useState<DayPlan[]>(itinerary)
  const [notes, setNotes] = useState<Record<string, string>>(initialNotes)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const [regeneratingDay, setRegeneratingDay] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)

  // Use props directly — tripId/shareId arrive async after Supabase save
  const tripId = initialTripId
  const shareId = initialShareId

  const noteDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const numDays = days.length
  const currentDay = days[activeDay] ?? days[0]

  // Reset saved indicator after 2 s
  useEffect(() => {
    if (saveStatus === 'saved') {
      const t = setTimeout(() => setSaveStatus('idle'), 2000)
      return () => clearTimeout(t)
    }
  }, [saveStatus])

  const persistSave = useCallback(
    async (newDays: DayPlan[], newNotes: Record<string, string>) => {
      if (!tripId) return
      setSaveStatus('saving')
      try {
        await fetch('/api/trips', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: tripId, itinerary: newDays, notes: newNotes }),
        })
        setSaveStatus('saved')
      } catch {
        setSaveStatus('idle')
      }
    },
    [tripId]
  )

  function handleRemoveStop(dayIndex: number, stopIndex: number) {
    const newDays = days.map((day, di) =>
      di !== dayIndex
        ? day
        : { ...day, stops: day.stops.filter((_, si) => si !== stopIndex) }
    )
    setDays(newDays)
    persistSave(newDays, notes)
  }

  function handleNoteChange(stopId: string, text: string) {
    const newNotes = { ...notes, [stopId]: text }
    setNotes(newNotes)
    if (noteDebounceRef.current) clearTimeout(noteDebounceRef.current)
    noteDebounceRef.current = setTimeout(() => persistSave(days, newNotes), 800)
  }

  async function handleRegenerateDay(dayIndex: number) {
    if (!formData) return
    setRegeneratingDay(dayIndex)

    const allStopNames = days.flatMap((d) =>
      d.stops.filter((s) => s.type !== 'transit').map((s) => s.name)
    )
    const day = days[dayIndex]

    try {
      const res = await fetch('/api/regenerate-day', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destination,
          date: day.date,
          dayNumber: day.day,
          formData,
          allStopNames,
        }),
      })
      const json = await res.json()
      if (json.error) return

      const newDay: DayPlan = {
        ...json.day,
        stops: json.day.stops.map(enrichStop),
      }
      const newDays = days.map((d, i) => (i === dayIndex ? newDay : d))
      setDays(newDays)
      persistSave(newDays, notes)
    } finally {
      setRegeneratingDay(null)
    }
  }

  function handleShare() {
    if (!shareId) return
    const url = `${window.location.origin}/trip/${shareId}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">

      {/* ── Top nav ── */}
      <nav className="flex-shrink-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          {/* Left */}
          {readonly ? (
            <a
              href="/"
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors duration-200"
            >
              <IconArrowLeft />
              <span>Plan your own trip</span>
            </a>
          ) : (
            <button
              onClick={onReset}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors duration-200"
            >
              <IconArrowLeft />
              <span>New trip</span>
            </button>
          )}

          {/* Logo */}
          <div className="flex items-center gap-2">
            <BearLogo size="sm" />
            <span className="text-sm font-semibold text-gray-900">AgentOso</span>
          </div>

          {/* Right: save indicator + share button */}
          <div className="flex items-center gap-2">
            {!readonly && saveStatus !== 'idle' && (
              <span className={`text-xs transition-opacity duration-300 ${saveStatus === 'saved' ? 'text-green-500' : 'text-gray-400'}`}>
                {saveStatus === 'saving' ? 'Saving…' : 'Saved'}
              </span>
            )}
            {!readonly && shareId && (
              <button
                onClick={handleShare}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-200 ${
                  copied
                    ? 'bg-green-50 text-green-600'
                    : 'bg-rose-50 text-rose-500 hover:bg-rose-100'
                }`}
              >
                {copied ? (
                  <>
                    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z" />
                    </svg>
                    Link copied!
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M4.715 6.542 3.343 7.914a3 3 0 1 0 4.243 4.243l1.828-1.829A3 3 0 0 0 8.586 5.5L8 6.086a1.002 1.002 0 0 0-.154.199 2 2 0 0 1 .861 3.337L6.88 11.45a2 2 0 1 1-2.83-2.83l.793-.792a4.018 4.018 0 0 1-.128-1.287z" />
                      <path d="M6.586 4.672A3 3 0 0 0 7.414 9.5l.775-.776a2 2 0 0 1-.896-3.346L9.12 3.55a2 2 0 1 1 2.83 2.83l-.793.792c.112.42.155.855.128 1.287l1.372-1.372a3 3 0 1 0-4.243-4.243L6.586 4.672z" />
                    </svg>
                    Share
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* ── Shared trip banner ── */}
      {readonly && (
        <div className="flex-shrink-0 bg-rose-50 border-b border-rose-100 px-4 py-2.5 text-center">
          <p className="text-xs text-rose-500">
            Viewing a shared itinerary ·{' '}
            <a href="/" className="font-semibold underline underline-offset-2">
              Plan your own trip with AgentOso →
            </a>
          </p>
        </div>
      )}

      {/* ── Split body ── */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">

        {/* Map panel */}
        <div className="h-[42vh] lg:h-full lg:w-1/2 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-gray-100">
          <MapView itinerary={days} activeDay={activeDay} />
        </div>

        {/* Timeline panel */}
        <div className="flex-1 overflow-y-auto min-h-0">

          {/* Day selector */}
          {numDays > 1 && (
            <div className="sticky top-0 z-20 bg-white border-b border-gray-100 shadow-[0_1px_0_#f3f4f6]">
              <div className="flex overflow-x-auto scrollbar-none px-3 sm:px-5">
                {days.map((day, i) => {
                  const { weekday, date } = formatTabLabel(day.date)
                  const active = activeDay === i
                  return (
                    <button
                      key={i}
                      onClick={() => setActiveDay(i)}
                      className={`flex-shrink-0 flex flex-col items-center py-3 px-4 sm:px-5 border-b-2 transition-all duration-200 ${
                        active
                          ? 'border-rose-500 text-rose-500'
                          : 'border-transparent text-gray-400 hover:text-gray-700 hover:border-gray-200'
                      }`}
                    >
                      <span className={`text-[10px] font-bold uppercase tracking-widest mb-0.5 ${active ? 'text-rose-500' : 'text-gray-400'}`}>
                        Day {day.day}
                      </span>
                      <span className={`text-xs font-medium ${active ? 'text-rose-400' : 'text-gray-400'}`}>
                        {weekday} {date.split(' ')[1]}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Hero */}
          <header className="px-5 sm:px-8 pt-8 pb-6 border-b border-gray-100">
            <p className="text-[10px] font-bold tracking-[0.2em] text-rose-400 uppercase mb-3">
              {readonly ? 'Shared itinerary' : 'Your itinerary'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-light text-gray-900 leading-none tracking-tight uppercase mb-3">
              {destination}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500 font-serif">
              <span>{formatDateRange(startDate, endDate)}</span>
              <span className="text-gray-200">·</span>
              <span>{numDays} {numDays === 1 ? 'day' : 'days'}</span>
            </div>
          </header>

          {/* Day content */}
          <main className="px-5 sm:px-8 pt-7 pb-20">

            {/* Day header */}
            <div className="mb-7 flex items-end justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold tracking-[0.2em] text-gray-400 uppercase">
                  Day {currentDay.day}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-light text-gray-900 mt-1 tracking-tight">
                  {formatDayFull(currentDay.date)}
                </h2>
              </div>
              {!readonly && formData && (
                <button
                  onClick={() => handleRegenerateDay(activeDay)}
                  disabled={regeneratingDay !== null}
                  className="flex-shrink-0 flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-rose-500 border border-gray-200 hover:border-rose-200 hover:bg-rose-50 disabled:opacity-50 disabled:cursor-not-allowed px-3 py-1.5 rounded-full transition-all duration-200"
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="currentColor"
                    className={`w-3.5 h-3.5 ${regeneratingDay === activeDay ? 'animate-spin' : ''}`}
                  >
                    <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                    <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                  </svg>
                  {regeneratingDay === activeDay ? 'Regenerating…' : 'Regenerate day'}
                </button>
              )}
            </div>

            {/* Timeline */}
            {regeneratingDay === activeDay ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <div className="w-7 h-7 rounded-full border-2 border-rose-400 border-t-transparent animate-spin" />
                <p className="text-sm text-gray-400">Building a fresh day…</p>
              </div>
            ) : (
              <div className="relative">
                <div
                  className="absolute top-1 bottom-1 w-px bg-gray-100"
                  style={{ left: '15px' }}
                  aria-hidden="true"
                />
                <div className="space-y-0">
                  {currentDay.stops.map((stop, i) =>
                    stop.type === 'transit' ? (
                      <TransitRow key={stop.id ?? i} stop={stop} />
                    ) : (
                      <StopCard
                        key={stop.id ?? i}
                        stop={stop}
                        note={notes[stop.id] ?? ''}
                        readonly={readonly}
                        onRemove={readonly ? undefined : () => handleRemoveStop(activeDay, i)}
                        onNoteChange={readonly ? undefined : (text) => handleNoteChange(stop.id, text)}
                      />
                    )
                  )}
                  {currentDay.stops.filter((s) => s.type !== 'transit').length === 0 && (
                    <p className="text-sm text-gray-400 py-8 text-center">
                      No stops remaining.{!readonly && ' Try regenerating the day.'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
