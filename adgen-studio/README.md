# AdGen Studio

Turn any business URL into a 20-second TV ad — powered by OpenAI + Creatomate.

## Stack
- **Frontend + API**: Next.js 14
- **AI (scraping + script)**: OpenAI GPT-4o
- **Video rendering**: Creatomate
- **Database + storage**: Supabase
- **Demo deploy**: Vercel / Render / Netlify
- **Production**: Oracle Cloud Infrastructure (containerized)

---

## Quick Start

### 1. Clone and install
```bash
git clone <your-repo>
cd adgen-studio
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env.local
```
Then edit `.env.local` and fill in your real keys:
```
OPENAI_API_KEY=sk-...
CREATOMATE_API_KEY=...
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### 3. Set up Supabase database
1. Go to your Supabase project → SQL Editor → New Query
2. Paste and run the contents of `supabase-schema.sql`
3. This creates the `ad_jobs` table

### 4. Run locally
```bash
npm run dev
```
Open http://localhost:3000

---

## How it works

1. **User pastes a URL** → `/api/scrape` fetches the page HTML, sends it to GPT-4o, which returns brand data + a 4-scene ad script as JSON

2. **User reviews/edits** the brand profile and script in the editor

3. **User clicks Render** → `/api/render` sends the script to Creatomate's JSON API, which renders a 1920×1080 MP4

4. **Status polling** → `/api/status` polls Creatomate every 3 seconds until the render is `succeeded`, then shows the video

5. **All jobs** are saved to Supabase `ad_jobs` table for history

---

## API Routes

| Route | Method | What it does |
|-------|--------|--------------|
| `/api/scrape` | POST | Scrapes URL, extracts brand + writes script via GPT-4o |
| `/api/render` | POST | Sends script to Creatomate, saves job to Supabase |
| `/api/status` | GET | Polls Creatomate render status, updates Supabase |
| `/api/regenerate` | POST | Regenerates just the script via GPT-4o |

---

## Deploy to Vercel (demo)

```bash
npm install -g vercel
vercel
```
Add your env vars in the Vercel dashboard → Project Settings → Environment Variables.

---

## Deploy to Oracle Cloud (production)

### Option A: Docker + OCI Container Instances
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t adgen-studio .
docker tag adgen-studio <your-ocir-region>.ocir.io/<tenancy>/adgen-studio:latest
docker push <your-ocir-region>.ocir.io/<tenancy>/adgen-studio:latest
```

Then deploy via OCI Console → Container Instances → Create.

### Option B: OCI App Service
Use the OCI DevOps pipeline to pull from GitHub and deploy automatically.

Set all env vars in OCI → Container Instances → Environment Variables.

---

## File structure

```
adgen-studio/
├── pages/
│   ├── index.js          # Main UI (all 4 steps)
│   └── api/
│       ├── scrape.js     # URL → brand + script
│       ├── render.js     # Script → Creatomate video
│       ├── status.js     # Poll render status
│       └── regenerate.js # Regenerate script only
├── lib/
│   ├── supabase.js       # Supabase client
│   └── creatomate.js     # Creatomate render + status
├── styles/
│   └── globals.css       # Global styles
├── .env.example          # Env var template
├── supabase-schema.sql   # DB setup
└── next.config.js
```
