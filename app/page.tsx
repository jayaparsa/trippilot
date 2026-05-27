import Link from 'next/link'

// ─── Bear logo (inline for server component — no import needed) ──────────────

function BearMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const box = { sm: 'w-5 h-5', md: 'w-7 h-7', lg: 'w-9 h-9' }[size]
  const px  = { sm: 13, md: 18, lg: 22 }[size]
  return (
    <div className={`${box} rounded-lg bg-rose-500 flex items-center justify-center flex-shrink-0`}>
      <svg width={px} height={px} viewBox="0 0 28 28" fill="white">
        <circle cx="6"  cy="8"  r="4.5" />
        <circle cx="22" cy="8"  r="4.5" />
        <circle cx="14" cy="19" r="11"  />
      </svg>
    </div>
  )
}

// ─── App mockup ───────────────────────────────────────────────────────────────

function MockPin({ n, color, top, left }: { n: number; color: string; top: string; left: string }) {
  const fills: Record<string, string> = { rose: '#f43f5e', blue: '#3b82f6', green: '#22c55e' }
  const fill = fills[color] ?? fills.rose
  return (
    <div className="absolute" style={{ top, left, transform: 'translate(-50%, -100%)' }}>
      <svg width="22" height="28" viewBox="0 0 30 38" fill="none">
        <path d="M15 0C6.716 0 0 6.716 0 15c0 11.25 15 23 15 23S30 26.25 30 15C30 6.716 23.284 0 15 0z" fill={fill} stroke="white" strokeWidth="1.5" />
        <text x="15" y="20" textAnchor="middle" fontFamily="-apple-system,sans-serif" fontWeight="700" fontSize="13" fill="white">{n}</text>
      </svg>
    </div>
  )
}

function MockStopCard({ time, name, type, note }: { time: string; name: string; type: string; note?: string }) {
  const isRestaurant = type === 'restaurant'
  return (
    <div className="flex gap-3 mb-3">
      <div className="flex-shrink-0 mt-0.5">
        <div className={`w-6 h-6 rounded-full ring-2 ring-white flex items-center justify-center ${isRestaurant ? 'bg-[#ffe9ec] text-rose-400' : 'bg-[#ffe9ec] text-rose-500'}`}>
          {isRestaurant ? (
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
              <path d="M3 3a1 1 0 000 2h1v1a1 1 0 002 0V5h1a1 1 0 000-2H3zm3 9V8.236A3.001 3.001 0 005 14h1v3a1 1 0 002 0v-3h1a3 3 0 00-1-5.764V12H6zm7-9a1 1 0 00-1 1v5.586l-.707.707A1 1 0 0014 12h1v5a1 1 0 002 0V3a1 1 0 00-1-1h-2z" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm3 1h2v2H7V5zm0 4h2v2H7V9zm4-4h2v2h-2V5zm0 4h2v2h-2V9z" clipRule="evenodd" />
            </svg>
          )}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[9px] text-gray-400 mb-1">{time}</p>
        <div className="bg-white rounded-xl border border-gray-100 px-3 py-2 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <p className="font-serif text-[11px] font-semibold text-gray-900 truncate">{name}</p>
            <span className={`text-[8px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full flex-shrink-0 ${isRestaurant ? 'bg-[#ffe9ec] text-rose-400' : 'bg-[#ffe9ec] text-rose-500'}`}>{type}</span>
          </div>
          {note && <p className="text-[9px] text-gray-400 mt-1.5 pt-1.5 border-t border-gray-100 leading-relaxed">{note}</p>}
        </div>
      </div>
    </div>
  )
}

function MockTransit({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-1.5 mb-3">
      <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3 text-gray-300">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
      </div>
      <div className="flex items-center gap-1.5 flex-1 text-[9px] text-gray-400">
        <div className="flex-1 border-t border-dashed border-gray-200" />
        <span className="flex-shrink-0">{label}</span>
        <div className="flex-1 border-t border-dashed border-gray-200" />
      </div>
    </div>
  )
}

function AppMockup() {
  return (
    <div className="rounded-2xl overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.18)] border border-gray-200/80 bg-white">
      {/* Browser chrome */}
      <div className="bg-gray-50 px-4 py-2.5 flex items-center gap-3 border-b border-gray-200">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
          <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
          <div className="w-2.5 h-2.5 rounded-full bg-gray-300" />
        </div>
        <div className="flex-1 bg-white rounded h-5 border border-gray-200 flex items-center px-2.5 gap-1.5 max-w-[220px] mx-auto">
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-2.5 h-2.5 text-gray-400 flex-shrink-0">
            <path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10zm0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" />
          </svg>
          <span className="text-[9px] text-gray-400">agentoso.com/plan</span>
        </div>
      </div>

      {/* App nav */}
      <div className="bg-white/95 border-b border-gray-100 px-4 h-10 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="w-4 h-4 rounded bg-rose-500 flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 28 28" fill="white">
              <circle cx="6"  cy="8"  r="4.5" />
              <circle cx="22" cy="8"  r="4.5" />
              <circle cx="14" cy="19" r="11"  />
            </svg>
          </div>
          <span className="text-[10px] font-semibold text-gray-900">AgentOso</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-green-500 font-medium">Saved</span>
          <div className="text-[9px] bg-rose-50 text-rose-500 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
            <svg viewBox="0 0 16 16" fill="currentColor" className="w-2 h-2">
              <path d="M4.715 6.542 3.343 7.914a3 3 0 1 0 4.243 4.243l1.828-1.829A3 3 0 0 0 8.586 5.5L8 6.086a1.002 1.002 0 0 0-.154.199 2 2 0 0 1 .861 3.337L6.88 11.45a2 2 0 1 1-2.83-2.83l.793-.792a4.018 4.018 0 0 1-.128-1.287z" />
              <path d="M6.586 4.672A3 3 0 0 0 7.414 9.5l.775-.776a2 2 0 0 1-.896-3.346L9.12 3.55a2 2 0 1 1 2.83 2.83l-.793.792c.112.42.155.855.128 1.287l1.372-1.372a3 3 0 1 0-4.243-4.243L6.586 4.672z" />
            </svg>
            Share
          </div>
        </div>
      </div>

      {/* Split view */}
      <div className="flex" style={{ height: '340px' }}>
        {/* Map */}
        <div className="w-[45%] relative overflow-hidden bg-[#f0ece0] border-r border-gray-100 flex-shrink-0">
          <div className="absolute inset-0">
            <div className="absolute w-full h-[2px] bg-white/70" style={{ top: '35%' }} />
            <div className="absolute w-full h-[2px] bg-white/70" style={{ top: '62%' }} />
            <div className="absolute h-full w-[2px] bg-white/70" style={{ left: '38%' }} />
            <div className="absolute h-full w-[2px] bg-white/70" style={{ left: '68%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '15%', left: '8%', width: '27%', height: '18%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '15%', left: '41%', width: '24%', height: '18%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '15%', left: '71%', width: '22%', height: '18%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '38%', left: '8%', width: '27%', height: '21%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '38%', left: '41%', width: '24%', height: '21%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '38%', left: '71%', width: '22%', height: '21%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '65%', left: '8%', width: '27%', height: '22%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '65%', left: '41%', width: '24%', height: '22%' }} />
            <div className="absolute rounded-sm bg-[#e8e3d0]" style={{ top: '65%', left: '71%', width: '22%', height: '22%' }} />
          </div>
          <MockPin n={1} color="rose" top="33%" left="38%" />
          <MockPin n={2} color="rose" top="60%" left="68%" />
          <MockPin n={1} color="blue" top="58%" left="38%" />
          <MockPin n={2} color="blue" top="33%" left="68%" />
        </div>

        {/* Timeline */}
        <div className="flex-1 bg-white flex flex-col min-w-0">
          <div className="border-b border-gray-100 flex px-3 flex-shrink-0">
            {['Day 1', 'Day 2', 'Day 3'].map((d, i) => (
              <div key={d} className={`px-3 py-2 text-[9px] font-bold uppercase tracking-widest border-b-2 ${i === 0 ? 'border-rose-500 text-rose-500' : 'border-transparent text-gray-300'}`}>{d}</div>
            ))}
          </div>
          <div className="px-4 pt-3 pb-2 border-b border-gray-100 flex-shrink-0">
            <p className="text-[8px] font-bold tracking-[0.15em] uppercase text-rose-400 mb-0.5">Your itinerary</p>
            <p className="font-display text-xl font-light uppercase text-gray-900 tracking-tight leading-none">Paris</p>
            <p className="text-[9px] text-gray-400 mt-0.5">May 28 – June 2, 2026 · 5 days</p>
          </div>
          <div className="px-4 pt-3 pb-1 flex items-center justify-between flex-shrink-0">
            <div>
              <p className="text-[8px] font-bold tracking-widest uppercase text-gray-400">Day 1</p>
              <p className="font-display text-sm font-light text-gray-900 mt-0.5">Thursday, May 28</p>
            </div>
            <div className="text-[8px] text-gray-400 border border-gray-200 rounded-full px-2 py-0.5 flex items-center gap-1">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-2 h-2">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
              </svg>
              Regenerate
            </div>
          </div>
          <div className="px-4 pt-2 overflow-hidden flex-1 relative">
            <div className="absolute top-2 bottom-0 w-px bg-gray-100" style={{ left: '22px' }} />
            <MockStopCard time="9:00 AM · 90 min" name="Eiffel Tower" type="attraction" />
            <MockTransit label="Walk · 15 min" />
            <MockStopCard time="11:30 AM · 75 min" name="Café de Flore" type="restaurant" note="Try the croque monsieur — Elisa's pick ✨" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">

      {/* ── Nav ── */}
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BearMark size="md" />
            <span className="font-semibold text-gray-900 text-lg tracking-tight">AgentOso</span>
          </div>
          <Link href="/plan" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
            Start planning →
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-rose-50 text-rose-500 text-xs font-semibold tracking-wider px-4 py-1.5 rounded-full mb-8">
          <span className="text-base leading-none">🐻</span>
          Agent Oh-so Helpful
        </div>

        <h1 className="font-display text-6xl sm:text-7xl lg:text-[88px] font-light text-gray-900 leading-[0.92] tracking-tight mb-7 uppercase">
          Your perfect trip,
          <br />
          <span className="italic text-rose-500">oh-so effortlessly.</span>
        </h1>

        <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed mb-10">
          Tell AgentOso your destination, pace, and interests. Your personal trip assistant
          builds a complete day-by-day itinerary — personalized, editable, and ready to
          share in seconds.
        </p>

        <Link
          href="/plan"
          className="inline-flex items-center gap-2.5 bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white font-semibold text-base px-8 py-4 rounded-full shadow-lg shadow-rose-200 hover:shadow-rose-300 transition-all duration-200 hover:-translate-y-0.5"
        >
          Plan my trip free
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M4 8a.5.5 0 0 1 .5-.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5A.5.5 0 0 1 4 8z" clipRule="evenodd" />
          </svg>
        </Link>
        <p className="mt-4 text-sm text-gray-400">No account needed. Free to use.</p>
      </section>

      {/* ── App mockup ── */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <AppMockup />
      </section>

      {/* ── Benefits ── */}
      <section className="border-t border-gray-100 bg-gray-50/50">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <p className="text-center text-[11px] font-bold tracking-[0.2em] uppercase text-gray-400 mb-12">
            Everything you need to plan and share
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">

            <div className="text-center sm:text-left">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center mb-4 mx-auto sm:mx-0">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-rose-500">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <h3 className="font-serif text-lg font-semibold text-gray-900 mb-2">Oh-so personalized</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Your personal assistant knows the best spots in every city. Your itinerary
                is tailored to your pace, interests, and hotel — not a generic tourist list.
              </p>
            </div>

            <div className="text-center sm:text-left">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center mb-4 mx-auto sm:mx-0">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-rose-500">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
              </div>
              <h3 className="font-serif text-lg font-semibold text-gray-900 mb-2">Fully editable</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Remove stops, regenerate entire days, or drop in personal notes.
                The suggestion is the starting point — you&apos;re always in control.
              </p>
            </div>

            <div className="text-center sm:text-left">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center mb-4 mx-auto sm:mx-0">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-rose-500">
                  <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                </svg>
              </div>
              <h3 className="font-serif text-lg font-semibold text-gray-900 mb-2">Share with anyone</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                One link gives your travel companions a beautiful view of the full itinerary
                and map. No app, no account — just open and explore.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="py-24 text-center">
        <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-gray-400 mb-4">Bear with us while we plan</p>
        <h2 className="font-display text-4xl sm:text-5xl font-light text-gray-900 tracking-tight uppercase mb-6">
          Ready to explore?
        </h2>
        <p className="text-gray-500 mb-8 text-lg">Your next adventure is a few clicks away.</p>
        <Link
          href="/plan"
          className="inline-flex items-center gap-2.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-base px-8 py-4 rounded-full transition-all duration-200 hover:-translate-y-0.5"
        >
          Plan my trip free
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
            <path fillRule="evenodd" d="M4 8a.5.5 0 0 1 .5-.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5A.5.5 0 0 1 4 8z" clipRule="evenodd" />
          </svg>
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BearMark size="sm" />
            <span className="text-sm font-semibold text-gray-900">AgentOso</span>
          </div>
          <p className="text-sm text-gray-400">Oh-so ready for your next adventure 🐻</p>
        </div>
      </footer>

    </div>
  )
}
