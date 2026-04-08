const CREATOMATE_API_KEY = process.env.CREATOMATE_API_KEY
const CREATOMATE_BASE_URL = 'https://api.creatomate.com/v1'

/**
 * Renders a 20-second ad video using Creatomate.
 * Uses a simple template with 4 text scenes and brand colors.
 *
 * @param {Object} params
 * @param {string} params.businessName
 * @param {string} params.tagline
 * @param {string} params.scene1 - Opening hook text
 * @param {string} params.scene2 - Headline text
 * @param {string} params.scene3 - Story beat text
 * @param {string} params.cta    - Call to action text
 * @param {string} params.primaryColor - Hex color e.g. "#C0392B"
 * @returns {Promise<{renderId: string, url: string|null, status: string}>}
 */
export async function renderAd({ businessName, tagline, scene1, scene2, scene3, cta, primaryColor }) {
  if (!CREATOMATE_API_KEY) throw new Error('Missing CREATOMATE_API_KEY')

  // This uses Creatomate's JSON template system.
  // Each "element" is a scene in the 20-second video.
  const body = {
    output_format: 'mp4',
    width: 1920,
    height: 1080,
    duration: 20,
    elements: [
      // Scene 1: Opening hook (0-5s) — dark background + text
      {
        type: 'composition',
        time: 0,
        duration: 5,
        elements: [
          {
            type: 'shape',
            shape: 'rectangle',
            fill_color: primaryColor || '#1a1a1a',
            x: '50%', y: '50%',
            width: '100%', height: '100%',
          },
          {
            type: 'text',
            text: scene1,
            y: '50%', x: '50%',
            width: '80%',
            font_family: 'Montserrat',
            font_weight: '300',
            font_size: 52,
            fill_color: '#ffffff',
            x_alignment: '50%',
            y_alignment: '50%',
          },
        ],
      },
      // Scene 2: Headline (5-10s) — white background + brand color text
      {
        type: 'composition',
        time: 5,
        duration: 5,
        elements: [
          {
            type: 'shape',
            shape: 'rectangle',
            fill_color: '#ffffff',
            x: '50%', y: '50%',
            width: '100%', height: '100%',
          },
          {
            type: 'text',
            text: scene2,
            y: '50%', x: '50%',
            width: '80%',
            font_family: 'Montserrat',
            font_weight: '700',
            font_size: 72,
            fill_color: primaryColor || '#1a1a1a',
            x_alignment: '50%',
            y_alignment: '50%',
          },
        ],
      },
      // Scene 3: Story beat (10-16s)
      {
        type: 'composition',
        time: 10,
        duration: 6,
        elements: [
          {
            type: 'shape',
            shape: 'rectangle',
            fill_color: '#111111',
            x: '50%', y: '50%',
            width: '100%', height: '100%',
          },
          {
            type: 'text',
            text: scene3,
            y: '45%', x: '50%',
            width: '75%',
            font_family: 'Montserrat',
            font_weight: '300',
            font_size: 44,
            fill_color: '#ffffff',
            x_alignment: '50%',
            y_alignment: '50%',
          },
        ],
      },
      // Scene 4: CTA (16-20s) — brand color background
      {
        type: 'composition',
        time: 16,
        duration: 4,
        elements: [
          {
            type: 'shape',
            shape: 'rectangle',
            fill_color: primaryColor || '#C0392B',
            x: '50%', y: '50%',
            width: '100%', height: '100%',
          },
          {
            type: 'text',
            text: businessName,
            y: '40%', x: '50%',
            width: '80%',
            font_family: 'Montserrat',
            font_weight: '700',
            font_size: 64,
            fill_color: '#ffffff',
            x_alignment: '50%',
            y_alignment: '50%',
          },
          {
            type: 'text',
            text: cta,
            y: '62%', x: '50%',
            width: '80%',
            font_family: 'Montserrat',
            font_weight: '400',
            font_size: 36,
            fill_color: 'rgba(255,255,255,0.85)',
            x_alignment: '50%',
            y_alignment: '50%',
          },
        ],
      },
    ],
  }

  const response = await fetch(`${CREATOMATE_BASE_URL}/renders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${CREATOMATE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Creatomate error: ${err}`)
  }

  const data = await response.json()
  // Creatomate returns an array of renders
  const render = Array.isArray(data) ? data[0] : data

  return {
    renderId: render.id,
    url: render.url || null,
    status: render.status, // 'planned' | 'rendering' | 'succeeded' | 'failed'
  }
}

/**
 * Poll a render by ID until it succeeds or fails.
 */
export async function getRenderStatus(renderId) {
  const response = await fetch(`${CREATOMATE_BASE_URL}/renders/${renderId}`, {
    headers: { Authorization: `Bearer ${CREATOMATE_API_KEY}` },
  })
  if (!response.ok) throw new Error('Failed to fetch render status')
  const render = await response.json()
  return {
    renderId: render.id,
    url: render.url || null,
    status: render.status,
  }
}
