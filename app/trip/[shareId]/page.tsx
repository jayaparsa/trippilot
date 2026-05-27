import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import type { DayPlan } from '@/app/components/TripPlanner'
import ItineraryView from '@/app/components/ItineraryView'

export default async function SharedTripPage({
  params,
}: {
  params: Promise<{ shareId: string }>
}) {
  const { shareId } = await params

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: trip, error } = await supabase
    .from('trips')
    .select('destination, start_date, end_date, itinerary, notes')
    .eq('share_id', shareId)
    .single()

  if (error || !trip) notFound()

  return (
    <ItineraryView
      itinerary={trip.itinerary as DayPlan[]}
      destination={trip.destination}
      startDate={trip.start_date}
      endDate={trip.end_date}
      initialNotes={trip.notes as Record<string, string>}
      readonly
    />
  )
}
