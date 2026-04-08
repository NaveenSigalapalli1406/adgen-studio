import { renderAd } from '../../lib/creatomate'
import { supabase } from '../../lib/supabase'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { businessName, tagline, scene1, scene2, scene3, cta, primaryColor, sourceUrl } = req.body

  if (!businessName || !scene1 || !cta) {
    return res.status(400).json({ error: 'Missing required fields: businessName, scene1, cta' })
  }

  try {
    // Kick off the Creatomate render
    const { renderId, url, status } = await renderAd({
      businessName,
      tagline,
      scene1,
      scene2,
      scene3,
      cta,
      primaryColor,
    })

    // Save the job to Supabase so we can track it
    const { data: job, error: dbError } = await supabase
      .from('ad_jobs')
      .insert({
        render_id: renderId,
        source_url: sourceUrl || null,
        business_name: businessName,
        tagline,
        scene1,
        scene2,
        scene3,
        cta,
        primary_color: primaryColor,
        status,
        video_url: url || null,
      })
      .select()
      .single()

    if (dbError) {
      // Non-fatal — log but still return the render info
      console.warn('Supabase insert failed:', dbError.message)
    }

    return res.status(200).json({
      success: true,
      renderId,
      jobId: job?.id || null,
      status,
      url: url || null,
    })
  } catch (err) {
    console.error('Render error:', err)
    return res.status(500).json({ error: err.message || 'Render failed' })
  }
}
