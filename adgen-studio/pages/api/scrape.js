import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { url } = req.body
  if (!url) return res.status(400).json({ error: 'URL is required' })

  try {
    // Step 1: Fetch the raw HTML of the page
    let html = ''
    try {
      const pageRes = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AdGenBot/1.0)' },
        signal: AbortSignal.timeout(8000),
      })
      html = await pageRes.text()
      // Strip scripts, styles, and excess whitespace to save tokens
      html = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .slice(0, 6000) // Keep first 6000 chars
    } catch (fetchErr) {
      console.warn('Could not fetch page, using URL only:', fetchErr.message)
      html = `URL: ${url}`
    }

    // Step 2: Ask GPT-4o to extract brand info and write an ad script
    const prompt = `
You are an expert advertising copywriter. Analyze the following website content and extract brand information, then write a compelling 20-second TV ad script.

Website URL: ${url}
Website content (truncated):
${html}

Return a JSON object with EXACTLY this structure (no markdown, no code fences, raw JSON only):
{
  "businessName": "The business name",
  "tagline": "A short compelling tagline (max 6 words)",
  "primaryColor": "#hexcolor (pick one that fits the brand, or #1a1a1a if unknown)",
  "description": "One sentence describing what the business does",
  "cta": "Call to action text e.g. Visit us at domain.com (max 8 words)",
  "script": {
    "scene1": "Opening hook — vivid sensory description, no direct sales pitch (max 15 words)",
    "scene2": "Headline — the core brand promise (max 6 words)",
    "scene3": "Story beat — emotional connection or key benefit (max 12 words)",
    "cta": "Final call to action (max 8 words)"
  }
}
`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 600,
      response_format: { type: 'json_object' },
    })

    const raw = completion.choices[0].message.content
    const brand = JSON.parse(raw)

    return res.status(200).json({ success: true, brand })
  } catch (err) {
    console.error('Scrape error:', err)
    return res.status(500).json({ error: err.message || 'Failed to extract brand data' })
  }
}
