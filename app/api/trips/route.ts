import { createClient } from '@supabase/supabase-js'
import type { DayPlan, TripFormData } from '@/app/components/TripPlanner'

function serverSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(req: Request) {
  const body: {
    destination: string
    startDate: string
    endDate: string
    formData: TripFormData
    itinerary: DayPlan[]
  } = await req.json()

  const shareId = crypto.randomUUID().replace(/-/g, '').slice(0, 8)
  const supabase = serverSupabase()

  const { data, error } = await supabase
    .from('trips')
    .insert({
      share_id: shareId,
      destination: body.destination,
      start_date: body.startDate,
      end_date: body.endDate,
      form_data: body.formData,
      itinerary: body.itinerary,
      notes: {},
    })
    .select('id, share_id')
    .single()

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ id: data.id, shareId: data.share_id })
}

export async function PATCH(req: Request) {
  const body: {
    id: string
    itinerary: DayPlan[]
    notes: Record<string, string>
  } = await req.json()

  const supabase = serverSupabase()

  const { error } = await supabase
    .from('trips')
    .update({
      itinerary: body.itinerary,
      notes: body.notes,
      updated_at: new Date().toISOString(),
    })
    .eq('id', body.id)

  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ ok: true })
}
