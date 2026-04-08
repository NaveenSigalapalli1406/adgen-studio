import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { businessName, tagline, description, instruction } = req.body

  if (!businessName) return res.status(400).json({ error: 'businessName is required' })

  try {
    const prompt = `
You are an expert advertising copywriter. 
Business: ${businessName}
Tagline: ${tagline || ''}
Description: ${description || ''}
${instruction ? `Special instruction: ${instruction}` : ''}

Write a fresh 20-second TV ad script. Return raw JSON only (no markdown):
{
  "scene1": "Opening hook — vivid sensory description (max 15 words)",
  "scene2": "Headline — core brand promise (max 6 words)",
  "scene3": "Story beat — emotional connection or key benefit (max 12 words)",
  "cta": "Call to action (max 8 words)"
}
`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.85,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    })

    const script = JSON.parse(completion.choices[0].message.content)
    return res.status(200).json({ success: true, script })
  } catch (err) {
    console.error('Regenerate error:', err)
    return res.status(500).json({ error: err.message })
  }
}
