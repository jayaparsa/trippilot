import Anthropic from '@anthropic-ai/sdk'
import type { TripFormData } from '@/app/components/TripPlanner'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an expert local travel guide. Generate a single replacement day itinerary in JSON.

Rules:
- Cluster nearby attractions geographically to minimize transit time
- Schedule museums and outdoor attractions in the morning, lighter activities in the afternoon, restaurants and nightlife in the evening
- Suggest restaurants near each activity cluster for lunch and dinner
- For relaxed pace: 2-3 stops. For moderate pace: 4-5 stops. For packed pace: 6+ stops.
- Respect the user's stated interests
- Account for typical opening hours
- Include a short transit stop when there is significant distance between clusters
- If a hotel is provided, start the day nearby

Return ONLY a valid JSON object (not an array) with this exact structure:
{
  "day": <number>,
  "date": "YYYY-MM-DD",
  "stops": [
    {
      "name": "Place name",
      "address": "Full street address",
      "time": "9:00 AM",
      "duration_minutes": 90,
      "type": "attraction",
      "description": "One sentence about why this is worth visiting."
    }
  ]
}

The "type" field must be one of: attraction, restaurant, transit. Do not include any text outside the JSON object.`

export async function POST(req: Request) {
  const body: {
    destination: string
    date: string
    dayNumber: number
    formData: TripFormData
    allStopNames: string[]
  } = await req.json()

  const userMessage = [
    `Generate a fresh day ${body.dayNumber} itinerary for ${body.destination} on ${body.date}.`,
    body.formData.hotel ? `Staying at: ${body.formData.hotel}` : null,
    `Travel pace: ${body.formData.pace}`,
    `Interests: ${body.formData.interests.length > 0 ? body.formData.interests.join(', ') : 'general tourism'}`,
    body.allStopNames.length > 0
      ? `Do not repeat any of these already-visited places: ${body.allStopNames.join(', ')}`
      : null,
    `Return only the JSON object for day ${body.dayNumber}.`,
  ]
    .filter(Boolean)
    .join('\n')

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: userMessage }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) return Response.json({ error: 'Could not parse day from response.' }, { status: 500 })

  const day = JSON.parse(match[0])
  return Response.json({ day })
}
