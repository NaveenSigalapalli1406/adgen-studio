import { useState, useEffect, useRef } from 'react'
import Head from 'next/head'

const STEPS = ['Scrape', 'Brand', 'Script', 'Render']

const styles = {
  wrap: { minHeight: '100vh', display: 'flex', flexDirection: 'column' },

  // Topbar
  topbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 28px', height: 56, borderBottom: '1px solid var(--border)',
    background: 'var(--bg)', position: 'sticky', top: 0, zIndex: 100,
  },
  logo: {
    fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 800,
    letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 8,
  },
  logoDot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' },
  stepList: { display: 'flex', alignItems: 'center', gap: 2 },
  stepBtn: (active, done) => ({
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '5px 12px', borderRadius: 99, fontSize: 12,
    background: active ? 'var(--surface2)' : 'transparent',
    color: active ? 'var(--text)' : done ? 'var(--success)' : 'var(--text-muted)',
    fontWeight: active ? 500 : 400, cursor: 'pointer', border: 'none',
    fontFamily: 'var(--font-body)',
  }),
  stepNum: (active, done) => ({
    width: 18, height: 18, borderRadius: '50%', fontSize: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: active ? 'var(--text)' : done ? 'var(--success)' : 'var(--surface2)',
    color: active ? 'var(--bg)' : done ? '#fff' : 'var(--text-muted)',
    fontWeight: 600,
  }),
  sep: { color: 'var(--text-dim)', fontSize: 12, padding: '0 2px' },

  // Layout
  body: { display: 'flex', flex: 1, overflow: 'hidden', height: 'calc(100vh - 56px)' },
  sidebar: {
    width: 200, borderRight: '1px solid var(--border)',
    background: 'var(--surface)', padding: '16px 10px',
    display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto',
  },
  sideLabel: {
    fontSize: 10, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase',
    color: 'var(--text-dim)', padding: '10px 10px 4px',
  },
  sideItem: (active) => ({
    display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px',
    borderRadius: 'var(--radius)', fontSize: 13,
    color: active ? 'var(--text)' : 'var(--text-muted)',
    background: active ? 'var(--surface2)' : 'transparent',
    fontWeight: active ? 500 : 400, cursor: 'pointer', border: 'none',
    fontFamily: 'var(--font-body)', transition: 'all var(--transition)',
    textAlign: 'left', width: '100%',
  }),

  // Main area
  main: { flex: 1, overflowY: 'auto', padding: '32px 40px' },
  sectionTitle: {
    fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700,
    letterSpacing: '-0.02em', marginBottom: 6,
  },
  sectionSub: { fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 },

  // URL Input
  urlWrap: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '28px 32px', maxWidth: 580,
  },
  urlInput: {
    width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '11px 14px', fontSize: 14,
    color: 'var(--text)', fontFamily: 'var(--font-mono)', marginBottom: 14,
  },
  btnPrimary: (disabled) => ({
    background: disabled ? 'var(--surface2)' : 'var(--accent)',
    color: disabled ? 'var(--text-muted)' : '#fff',
    padding: '10px 24px', borderRadius: 'var(--radius)', fontSize: 13,
    fontWeight: 500, cursor: disabled ? 'not-allowed' : 'pointer',
    border: 'none', fontFamily: 'var(--font-body)', transition: 'all var(--transition)',
  }),
  btnGhost: {
    background: 'transparent', color: 'var(--text-muted)',
    border: '1px solid var(--border)', padding: '9px 18px',
    borderRadius: 'var(--radius)', fontSize: 13, fontFamily: 'var(--font-body)',
    transition: 'all var(--transition)',
  },

  // Brand card
  brandCard: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '24px 28px', maxWidth: 620,
    marginBottom: 16,
  },
  brandField: { marginBottom: 18 },
  fieldLabel: {
    fontSize: 10, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase',
    color: 'var(--text-muted)', marginBottom: 6, display: 'block',
  },
  fieldInput: {
    width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px', fontSize: 13,
    color: 'var(--text)', fontFamily: 'var(--font-body)',
  },
  colorDot: (color) => ({
    width: 24, height: 24, borderRadius: '50%', background: color,
    border: '2px solid var(--border)', cursor: 'pointer', display: 'inline-block',
  }),

  // Script editor
  sceneCard: (selected) => ({
    background: 'var(--surface)', border: `1px solid ${selected ? 'var(--border-hover)' : 'var(--border)'}`,
    borderRadius: 'var(--radius-lg)', marginBottom: 10, overflow: 'hidden',
    cursor: 'pointer', transition: 'border-color var(--transition)',
  }),
  sceneHead: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
    background: 'var(--surface)',
  },
  sceneNum: {
    width: 24, height: 24, borderRadius: '50%', border: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', flexShrink: 0,
  },
  sceneTitle: { flex: 1, fontSize: 13, fontWeight: 500 },
  sceneDur: { fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' },
  sceneBody: {
    padding: '12px 16px 16px', borderTop: '1px solid var(--border)',
    background: 'var(--surface)',
  },
  sceneTextarea: {
    width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '8px 12px', fontSize: 13,
    color: 'var(--text)', fontFamily: 'var(--font-body)', resize: 'vertical',
    minHeight: 64, lineHeight: 1.5,
  },
  tagRow: { display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' },
  tag: (type) => {
    const colors = {
      scene: { bg: 'rgba(76,175,80,0.1)', color: '#4CAF50' },
      headline: { bg: 'rgba(33,150,243,0.1)', color: '#42A5F5' },
      cta: { bg: 'rgba(229,57,53,0.12)', color: '#EF5350' },
    }
    const c = colors[type] || colors.scene
    return {
      fontSize: 10, padding: '2px 8px', borderRadius: 99,
      background: c.bg, color: c.color, fontWeight: 500,
    }
  },

  // Right panel
  rightPanel: {
    width: 240, borderLeft: '1px solid var(--border)',
    background: 'var(--surface)', display: 'flex', flexDirection: 'column',
  },
  panelTabs: { display: 'flex', borderBottom: '1px solid var(--border)' },
  panelTab: (active) => ({
    flex: 1, padding: '11px 0', textAlign: 'center', fontSize: 12,
    color: active ? 'var(--text)' : 'var(--text-muted)',
    fontWeight: active ? 500 : 400, cursor: 'pointer', border: 'none',
    background: 'transparent', borderBottom: `2px solid ${active ? 'var(--text)' : 'transparent'}`,
    fontFamily: 'var(--font-body)', transition: 'all var(--transition)',
  }),
  panelBody: { padding: 16, flex: 1, overflowY: 'auto' },
  propRow: { marginBottom: 14 },
  propInput: {
    width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '6px 10px', fontSize: 12,
    color: 'var(--text)', fontFamily: 'var(--font-body)',
  },
  propSelect: {
    width: '100%', background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '6px 10px', fontSize: 12,
    color: 'var(--text)', fontFamily: 'var(--font-body)',
  },

  // Preview / Render view
  previewBox: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', aspectRatio: '16/9', display: 'flex',
    alignItems: 'center', justifyContent: 'center', position: 'relative',
    overflow: 'hidden', marginBottom: 12, cursor: 'pointer',
    maxWidth: 640,
  },
  playBtn: {
    width: 52, height: 52, borderRadius: '50%',
    border: '1px solid var(--border-hover)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', background: 'var(--surface2)',
    marginBottom: 12,
  },
  tlBar: {
    height: 4, background: 'var(--surface2)', borderRadius: 2,
    overflow: 'hidden', marginBottom: 6,
  },

  // Status bar
  statusbar: {
    height: 40, borderTop: '1px solid var(--border)', display: 'flex',
    alignItems: 'center', justifyContent: 'space-between',
    padding: '0 28px', background: 'var(--surface)', fontSize: 11,
    color: 'var(--text-muted)',
  },

  // Misc
  errorBox: {
    background: 'rgba(229,57,53,0.08)', border: '1px solid rgba(229,57,53,0.2)',
    borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13,
    color: '#EF5350', marginBottom: 16,
  },
  successBox: {
    background: 'rgba(76,175,80,0.08)', border: '1px solid rgba(76,175,80,0.2)',
    borderRadius: 'var(--radius)', padding: '10px 14px', fontSize: 13,
    color: '#4CAF50', marginBottom: 16,
  },
  spinner: {
    width: 16, height: 16, border: '2px solid var(--border)',
    borderTopColor: 'var(--accent)', borderRadius: '50%',
    display: 'inline-block', marginRight: 8,
  },
  metaGrid: {
    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20,
  },
  metaCard: {
    background: 'var(--surface2)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '10px 14px',
  },
}

const SCENE_CONFIGS = [
  { key: 'scene1', title: 'Opening hook', type: 'scene', dur: '0 – 5s' },
  { key: 'scene2', title: 'Headline',     type: 'headline', dur: '5 – 10s' },
  { key: 'scene3', title: 'Story beat',  type: 'scene', dur: '10 – 16s' },
  { key: 'cta',    title: 'Call to action', type: 'cta', dur: '16 – 20s' },
]

export default function Home() {
  const [step, setStep] = useState(0)
  const [sideTab, setSideTab] = useState('script')
  const [panelTab, setPanelTab] = useState('props')
  const [selectedScene, setSelectedScene] = useState(0)

  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [brand, setBrand] = useState({
    businessName: '', tagline: '', description: '',
    primaryColor: '#E53935', cta: '',
  })
  const [script, setScript] = useState({
    scene1: '', scene2: '', scene3: '', cta: '',
  })

  const [renderId, setRenderId] = useState(null)
  const [jobId, setJobId] = useState(null)
  const [renderStatus, setRenderStatus] = useState(null)
  const [videoUrl, setVideoUrl] = useState(null)
  const pollRef = useRef(null)

  // --- API calls ---
  async function handleScrape() {
    if (!url.trim()) return setError('Please enter a URL')
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setBrand({
        businessName: data.brand.businessName || '',
        tagline: data.brand.tagline || '',
        description: data.brand.description || '',
        primaryColor: data.brand.primaryColor || '#E53935',
        cta: data.brand.cta || '',
      })
      setScript(data.brand.script || {})
      setStep(1)
    } catch (e) {
      setError(e.message || 'Failed to scrape URL')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegenerate() {
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: brand.businessName,
          tagline: brand.tagline,
          description: brand.description,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setScript(data.script)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleRender() {
    setError('')
    setLoading(true)
    setStep(3)
    setRenderStatus('rendering')
    setVideoUrl(null)
    try {
      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...brand,
          ...script,
          sourceUrl: url,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setRenderId(data.renderId)
      setJobId(data.jobId)
      setRenderStatus(data.status)
      if (data.url) setVideoUrl(data.url)
      else startPolling(data.renderId, data.jobId)
    } catch (e) {
      setError(e.message)
      setRenderStatus('failed')
    } finally {
      setLoading(false)
    }
  }

  function startPolling(rId, jId) {
    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/status?renderId=${rId}&jobId=${jId || ''}`)
        const data = await res.json()
        setRenderStatus(data.status)
        if (data.url) setVideoUrl(data.url)
        if (data.status === 'succeeded' || data.status === 'failed') {
          clearInterval(pollRef.current)
        }
      } catch (_) {}
    }, 3000)
  }

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current) }, [])

  // --- Render helpers ---
  const updateScript = (key, val) => setScript(s => ({ ...s, [key]: val }))
  const updateBrand = (key, val) => setBrand(b => ({ ...b, [key]: val }))

  function StepView() {
    if (step === 0) return (
      <div className="fade-up">
        <div style={styles.sectionTitle}>Drop a URL. Get a TV ad.</div>
        <div style={styles.sectionSub}>We'll extract your brand and write a 20-second ad script — instantly.</div>
        <div style={styles.urlWrap}>
          <label style={styles.fieldLabel}>Business URL</label>
          <input
            style={styles.urlInput}
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://yourbusiness.com"
            onKeyDown={e => e.key === 'Enter' && handleScrape()}
          />
          {error && <div style={styles.errorBox}>{error}</div>}
          <button
            style={styles.btnPrimary(loading || !url.trim())}
            onClick={handleScrape}
            disabled={loading || !url.trim()}
          >
            {loading
              ? <><span className="spin" style={styles.spinner} />Analyzing…</>
              : 'Generate Ad →'}
          </button>
          <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 12 }}>
            No account required · Free to generate
          </div>
        </div>
      </div>
    )

    if (step === 1) return (
      <div className="fade-up">
        <div style={styles.sectionTitle}>Brand profile extracted</div>
        <div style={styles.sectionSub}>Review and tweak before we write the script.</div>
        {error && <div style={styles.errorBox}>{error}</div>}
        <div style={styles.brandCard}>
          {[
            { label: 'Business name', key: 'businessName' },
            { label: 'Tagline', key: 'tagline' },
            { label: 'Description', key: 'description' },
            { label: 'Call to action', key: 'cta' },
          ].map(f => (
            <div key={f.key} style={styles.brandField}>
              <label style={styles.fieldLabel}>{f.label}</label>
              <input
                style={styles.fieldInput}
                value={brand[f.key]}
                onChange={e => updateBrand(f.key, e.target.value)}
              />
            </div>
          ))}
          <div style={styles.brandField}>
            <label style={styles.fieldLabel}>Primary brand color</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input
                type="color"
                value={brand.primaryColor}
                onChange={e => updateBrand('primaryColor', e.target.value)}
                style={{ width: 36, height: 36, border: 'none', borderRadius: '50%', cursor: 'pointer', background: 'none', padding: 0 }}
              />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-muted)' }}>
                {brand.primaryColor}
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={styles.btnPrimary(false)} onClick={() => setStep(2)}>Continue to Script →</button>
          <button style={styles.btnGhost} onClick={() => setStep(0)}>← Change URL</button>
        </div>
      </div>
    )

    if (step === 2) return (
      <div className="fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <div style={styles.sectionTitle}>20-second script</div>
            <div style={styles.sectionSub}>Click any scene to edit the text directly.</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={styles.btnGhost} onClick={handleRegenerate} disabled={loading}>
              {loading ? '…' : '↺ Regenerate'}
            </button>
            <button style={styles.btnPrimary(loading)} onClick={handleRender} disabled={loading}>
              Render Ad →
            </button>
          </div>
        </div>
        {error && <div style={styles.errorBox}>{error}</div>}
        {SCENE_CONFIGS.map((sc, i) => (
          <div key={sc.key} style={styles.sceneCard(selectedScene === i)} onClick={() => setSelectedScene(i)}>
            <div style={styles.sceneHead}>
              <div style={styles.sceneNum}>{i + 1}</div>
              <div style={styles.sceneTitle}>{sc.title}</div>
              <span style={styles.tag(sc.type)}>{sc.type}</span>
              <div style={styles.sceneDur}>{sc.dur}</div>
              <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>
                {selectedScene === i ? '▾' : '▸'}
              </span>
            </div>
            {selectedScene === i && (
              <div style={styles.sceneBody} onClick={e => e.stopPropagation()}>
                <textarea
                  style={styles.sceneTextarea}
                  value={script[sc.key] || ''}
                  onChange={e => updateScript(sc.key, e.target.value)}
                  rows={3}
                />
                <div style={styles.tagRow}>
                  {sc.type === 'scene' && <><span style={styles.tag('scene')}>visual</span><span style={styles.tag('scene')}>ambient music</span></>}
                  {sc.type === 'headline' && <><span style={styles.tag('headline')}>bold text</span><span style={styles.tag('headline')}>fade in</span></>}
                  {sc.type === 'cta' && <><span style={styles.tag('cta')}>brand color bg</span><span style={styles.tag('cta')}>logo</span></>}
                </div>
              </div>
            )}
          </div>
        ))}
        <button
          style={{ ...styles.btnGhost, width: '100%', marginTop: 4, padding: '10px', textAlign: 'center' }}
          onClick={() => setStep(1)}
        >
          ← Back to Brand
        </button>
      </div>
    )

    if (step === 3) return (
      <div className="fade-up" style={{ maxWidth: 640 }}>
        <div style={styles.sectionTitle}>
          {renderStatus === 'succeeded' ? 'Your ad is ready' : 'Rendering your ad…'}
        </div>
        <div style={styles.sectionSub}>
          {brand.businessName} · 20s · 1920×1080
        </div>
        {error && <div style={styles.errorBox}>{error}</div>}

        {/* Video preview or loading state */}
        <div style={styles.previewBox}>
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ textAlign: 'center' }}>
              {renderStatus === 'failed' ? (
                <div style={{ color: 'var(--accent)', fontSize: 13 }}>Render failed. Please try again.</div>
              ) : (
                <>
                  <div className="spin" style={{ ...styles.spinner, width: 28, height: 28, margin: '0 auto 12px', display: 'block' }} />
                  <div className="pulsing" style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    {renderStatus === 'rendering' ? 'Rendering… this takes ~20–30 seconds' : 'Queued…'}
                  </div>
                </>
              )}
            </div>
          )}
          <div style={{ position: 'absolute', bottom: 8, right: 10, fontSize: 10, color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-mono)' }}>
            0:20
          </div>
        </div>

        {/* Timeline */}
        <div style={styles.tlBar}>
          <div style={{ height: '100%', width: renderStatus === 'succeeded' ? '100%' : '45%', background: 'var(--accent)', borderRadius: 2, transition: 'width 0.5s' }} />
        </div>
        <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
          {[
            { label: 'Opening', color: 'rgba(76,175,80,0.15)', text: '#4CAF50', flex: 5 },
            { label: 'Headline', color: 'rgba(33,150,243,0.15)', text: '#42A5F5', flex: 5 },
            { label: 'Story', color: 'rgba(76,175,80,0.15)', text: '#4CAF50', flex: 6 },
            { label: 'CTA', color: 'rgba(229,57,53,0.15)', text: '#EF5350', flex: 4 },
          ].map(s => (
            <div key={s.label} style={{
              flex: s.flex, height: 22, background: s.color, borderRadius: 3,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9, color: s.text, fontWeight: 500,
            }}>{s.label}</div>
          ))}
        </div>

        {/* Meta */}
        <div style={styles.metaGrid}>
          {[
            { l: 'Format', v: 'MP4 · H.264' },
            { l: 'Resolution', v: '1920 × 1080' },
            { l: 'Duration', v: '20 seconds' },
            { l: 'Voiceover', v: 'Text only' },
          ].map(m => (
            <div key={m.l} style={styles.metaCard}>
              <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>{m.l}</div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{m.v}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {videoUrl && (
            <a href={videoUrl} download={`${brand.businessName}-ad.mp4`} style={{ textDecoration: 'none' }}>
              <button style={styles.btnPrimary(false)}>↓ Download MP4</button>
            </a>
          )}
          <button style={styles.btnGhost} onClick={() => setStep(2)}>← Edit Script</button>
          <button style={styles.btnGhost} onClick={handleRender} disabled={loading}>
            ↺ Re-render
          </button>
        </div>
      </div>
    )

    return null
  }

  return (
    <>
      <Head>
        <title>AdGen Studio</title>
        <meta name="description" content="Turn any URL into a TV ad in seconds" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><circle cx='16' cy='16' r='16' fill='%23E53935'/></svg>" />
      </Head>

      <div style={styles.wrap}>
        {/* Topbar */}
        <div style={styles.topbar}>
          <div style={styles.logo}>
            <div style={styles.logoDot} />
            AdGen Studio
          </div>
          <div style={styles.stepList}>
            {STEPS.map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
                <button style={styles.stepBtn(step === i, step > i)} onClick={() => step > i && setStep(i)}>
                  <div style={styles.stepNum(step === i, step > i)}>
                    {step > i ? '✓' : i + 1}
                  </div>
                  {s}
                </button>
                {i < STEPS.length - 1 && <span style={styles.sep}>›</span>}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {step === 2 && <button style={styles.btnGhost} onClick={() => setStep(3)}>Preview</button>}
            {step < 2
              ? <button style={styles.btnPrimary(step === 0)} onClick={() => step === 1 && setStep(2)}>Continue →</button>
              : step === 2 && <button style={styles.btnPrimary(loading)} onClick={handleRender} disabled={loading}>Render Ad →</button>
            }
          </div>
        </div>

        {/* Body */}
        <div style={styles.body}>
          {/* Sidebar */}
          <div style={styles.sidebar}>
            <div style={styles.sideLabel}>Project</div>
            {[
              { key: 'script', label: '📄  Script', showFrom: 2 },
              { key: 'brand', label: '🎨  Brand Kit', showFrom: 1 },
              { key: 'assets', label: '🖼  Assets', showFrom: 1 },
            ].map(item => (
              <button
                key={item.key}
                style={styles.sideItem(sideTab === item.key && step >= item.showFrom)}
                onClick={() => { setSideTab(item.key); if (step >= item.showFrom) {} }}
              >
                {item.label}
              </button>
            ))}
            <div style={styles.sideLabel}>Settings</div>
            {[
              { key: 'format', label: '⚙  Ad Format' },
              { key: 'music', label: '🎵  Music' },
              { key: 'voice', label: '🗣  Voiceover' },
            ].map(item => (
              <button key={item.key} style={styles.sideItem(false)}>{item.label}</button>
            ))}
            <div style={{ flex: 1 }} />
            {brand.businessName && (
              <div style={{
                fontSize: 11, color: 'var(--text-muted)', padding: '8px 10px',
                borderTop: '1px solid var(--border)', marginTop: 8,
              }}>
                <div style={{ fontWeight: 500, color: 'var(--text)', marginBottom: 2 }}>
                  {brand.businessName}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: brand.primaryColor }} />
                  {url.replace(/https?:\/\//, '').replace(/\/$/, '')}
                </div>
              </div>
            )}
          </div>

          {/* Main content */}
          <div style={styles.main}>
            <StepView />
          </div>

          {/* Right panel — only show in script/render steps */}
          {step >= 2 && (
            <div style={styles.rightPanel}>
              <div style={styles.panelTabs}>
                {['props', 'brand', 'hist'].map(t => (
                  <button key={t} style={styles.panelTab(panelTab === t)} onClick={() => setPanelTab(t)}>
                    {t === 'props' ? 'Properties' : t === 'brand' ? 'Brand' : 'History'}
                  </button>
                ))}
              </div>
              <div style={styles.panelBody}>
                {panelTab === 'props' && (
                  <>
                    <div style={styles.propRow}>
                      <label style={styles.fieldLabel}>Visual style</label>
                      <select style={styles.propSelect}>
                        <option>Slow zoom in</option>
                        <option>Pan left</option>
                        <option>Static shot</option>
                        <option>Cross fade</option>
                      </select>
                    </div>
                    <div style={styles.propRow}>
                      <label style={styles.fieldLabel}>Scene duration (s)</label>
                      <input style={styles.propInput} type="number" defaultValue={5} min={2} max={10} />
                    </div>
                    <div style={styles.propRow}>
                      <label style={styles.fieldLabel}>Text overlay</label>
                      <input style={styles.propInput} placeholder="Optional overlay…" />
                    </div>
                    <div style={styles.propRow}>
                      <label style={styles.fieldLabel}>Music cue</label>
                      <select style={styles.propSelect}>
                        <option>Ambient – soft intro</option>
                        <option>Upbeat – energetic</option>
                        <option>Emotional – warm</option>
                        <option>None</option>
                      </select>
                    </div>
                  </>
                )}
                {panelTab === 'brand' && (
                  <>
                    <div style={styles.propRow}>
                      <label style={styles.fieldLabel}>Business name</label>
                      <input style={styles.propInput} value={brand.businessName} onChange={e => updateBrand('businessName', e.target.value)} />
                    </div>
                    <div style={styles.propRow}>
                      <label style={styles.fieldLabel}>Tagline</label>
                      <input style={styles.propInput} value={brand.tagline} onChange={e => updateBrand('tagline', e.target.value)} />
                    </div>
                    <div style={styles.propRow}>
                      <label style={styles.fieldLabel}>Primary color</label>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input type="color" value={brand.primaryColor} onChange={e => updateBrand('primaryColor', e.target.value)}
                          style={{ width: 28, height: 28, borderRadius: '50%', border: 'none', cursor: 'pointer', padding: 0, background: 'none' }} />
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{brand.primaryColor}</span>
                      </div>
                    </div>
                  </>
                )}
                {panelTab === 'hist' && (
                  <>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>Version history</div>
                    {['Current draft', 'v2 – after regenerate', 'v1 – initial'].map((v, i) => (
                      <div key={v} style={{
                        padding: '8px 10px', background: 'var(--surface2)',
                        borderRadius: 'var(--radius)', marginBottom: 6,
                        borderLeft: i === 0 ? '2px solid var(--accent)' : '2px solid transparent',
                        cursor: 'pointer',
                      }}>
                        <div style={{ fontSize: 11, fontWeight: i === 0 ? 500 : 400 }}>{v}</div>
                        <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                          {['Just now', '12 min ago', '21 min ago'][i]} · 4 scenes
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Status bar */}
        <div style={styles.statusbar}>
          <div style={{ display: 'flex', gap: 16 }}>
            <span>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', display: 'inline-block', marginRight: 5 }} />
              Auto-saved
            </span>
            {brand.businessName && <span>{brand.businessName} · 20s</span>}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {step > 0 && <button style={{ ...styles.btnGhost, padding: '4px 12px', fontSize: 11 }} onClick={() => setStep(s => s - 1)}>← Back</button>}
            {step < 3 && <button style={{ ...styles.btnPrimary(false), padding: '5px 14px', fontSize: 11 }} onClick={() => step === 2 ? handleRender() : setStep(s => s + 1)}>
              {step === 2 ? 'Render →' : 'Next →'}
            </button>}
          </div>
        </div>
      </div>
    </>
  )
}
