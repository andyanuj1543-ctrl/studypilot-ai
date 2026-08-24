# 🚀 StudyPilot AI — Production Deployment Guide

StudyPilot AI is fully optimized and production-ready for deployment on **Vercel**, **Docker / Google Cloud Run**, **Render**, or **Railway**.

---

## 1. ⚡ Deployment on Vercel (Recommended)

Vercel is the native platform for Next.js 16 App Router applications.

### Option A: Via Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

### Option B: Via GitHub / GitLab Import
1. Push your repository to GitHub / GitLab.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repo.
3. Add the following **Environment Variables**:

| Variable | Description | Value Example |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL | `https://xyz.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Public Key | `eyJhbG...` |
| `GOOGLE_GEMINI_API_KEY` | Gemini AI API Key | `AIzaSy...` |
| `NEXT_PUBLIC_APP_URL` | Deployment Domain | `https://your-app.vercel.app` |

4. Click **Deploy**.

---

## 2. 🐳 Deployment via Docker (Cloud Run / AWS / Railway / Render)

StudyPilot AI includes a multi-stage production `Dockerfile`.

### Build & Run Locally with Docker
```bash
# 1. Build the Docker image
docker build -t studypilot-ai .

# 2. Run the container on port 3000
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL="https://xyz.supabase.co" \
  -e NEXT_PUBLIC_SUPABASE_ANON_KEY="your_anon_key" \
  -e GOOGLE_GEMINI_API_KEY="your_gemini_key" \
  studypilot-ai
```

### Deploy to Google Cloud Run
```bash
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/studypilot-ai
gcloud run deploy studypilot-ai \
  --image gcr.io/YOUR_PROJECT_ID/studypilot-ai \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

---

## 3. 🧪 Production Verification Checklist

Before opening to public users, verify:
- [x] Production build passes cleanly: `npm run build`
- [x] Environment variables configured correctly in hosting provider dashboard
- [x] Database fallback / local storage modes active when Supabase API key is in demo mode
- [x] Gemini AI fallback active if API key is rate-limited or unconfigured
