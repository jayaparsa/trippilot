import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

const SYSTEM_PROMPT = `You are an expert local travel guide and trip planner. When given trip details, you create a realistic, well-organized day-by-day itinerary.

Rules:
- Cluster nearby attractions geographically to minimize transit time between stops
- Schedule activities in a realistic order: museums, historic sites, and outdoor attractions in the morning; lighter activities and shopping in the afternoon; restaurants and nightlife in the evening
- Suggest restaurants near each activity cluster for lunch and dinner
- For relaxed pace: 2-3 stops per day. For moderate pace: 4-5 stops per day. For packed pace: 6+ stops per day.
- Respect the user's stated interests when selecting activities and restaurants
- Account for typical opening hours (most museums open 9-10am, many close on Mondays, restaurants don't open for dinner before 6pm)
- Include a short transit stop when there is significant distance between clusters
- If a hotel is provided, start each day's first stop nearby

Return ONLY a valid JSON array with no explanation text before or after. The format must be exactly:
[
  {
    "day": 1,
    "date": "YYYY-MM-DD",
    "stops": [
      {
        "name": "Place name",
        "address": "Full street address",
        "time": "9:00 AM",
        "duration_minutes": 90,
        "type": "attraction",
        "description": "One sentence about why this is worth visiting or what to do here."
      }
    ]
  }
]

The "type" field must be one of: attraction, restaurant, transit. Do not include any text outside the JSON array.`

export async function POST(request: Request) {
  const body = await request.json()
  const { destination, startDate, endDate, hotel, attractions, pace, interests } = body

  const start = new Date(startDate)
  const end = new Date(endDate)
  const numDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1)

  const mustSee = (attractions as string[]).filter(Boolean)
  const userMessage = [
    `Plan a ${numDays}-day trip to ${destination} from ${startDate} to ${endDate}.`,
    hotel ? `Staying at: ${hotel}` : null,
    mustSee.length > 0 ? `Must-see attractions: ${mustSee.join(', ')}` : null,
    `Travel pace: ${pace}`,
    `Interests: ${(interests as string[]).length > 0 ? (interests as string[]).join(', ') : 'general tourism'}`,
  ]
    .filter(Boolean)
    .join('\n')

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 8192,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: userMessage }],
  })

  const text = message.content[0].type === 'text' ? message.content[0].text : ''

  const jsonMatch = text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) {
    return Response.json({ error: 'Could not parse itinerary from response.' }, { status: 500 })
  }

  const itinerary = JSON.parse(jsonMatch[0])
  return Response.json({ itinerary })
}
