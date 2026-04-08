import { getRenderStatus } from '../../lib/creatomate'
import { supabase } from '../../lib/supabase'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const { renderId, jobId } = req.query
  if (!renderId) return res.status(400).json({ error: 'renderId is required' })

  try {
    const { status, url } = await getRenderStatus(renderId)

    // Update Supabase if we have a jobId and the render is done
    if (jobId && (status === 'succeeded' || status === 'failed')) {
      await supabase
        .from('ad_jobs')
        .update({ status, video_url: url || null })
        .eq('id', jobId)
    }

    return res.status(200).json({ success: true, status, url: url || null })
  } catch (err) {
    console.error('Status check error:', err)
    return res.status(500).json({ error: err.message })
  }
}
