# 🎓 StudyPilot AI — Your AI Study Agent

> **Production-ready AI Personal Study Agent** built with Next.js 16, MongoDB Atlas, OpenAI, RAG Vector Search, and Adaptive Learning Engine.

---

## ✨ Features

- **📚 Predefined & Custom Subject Builder**: Content-agnostic system supporting any academic or professional subject (*Computer Architecture, Physics, Law, Economics, Biology, AI/ML, Marketing*).
- **📄 Multi-Source Ingestion Pipeline**: Upload `.pdf`, `.ppt`, `.pptx`, `.doc`, `.docx`, `.txt`, pasted notes, or website URLs to automatically extract structured unit & topic syllabi.
- **🧠 Source-Aware RAG AI Tutor**: Retrieval Augmented Generation system that uses user-uploaded study material as the primary source of truth, complete with source citations.
- **📅 Adaptive Day-by-Day Study Planner**: Generates personalized study schedules based on exam dates, daily study hours, topic difficulty, and mastery levels. Automatically reschedules missed tasks.
- **🎯 Targeted Quiz System**: Generates custom quizzes for subjects, units, topics, or uploaded documents. Analyzes quiz attempts, calculates score %, and identifies weak areas.
- **⚡ "What Should I Study Now?"**: One-click AI recommendation engine providing the single best task to focus on based on exam urgency and weak spots.
- **📊 Performance & Mastery Analytics**: Track overall preparation %, completed topics, weak vs strong areas, total hours studied, and study streaks.
- **🛡️ Secure Unified Backend**: Mongoose schemas for MongoDB Atlas, JWT authentication, and server-side OpenAI API key security.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, Lucide Icons, Recharts
- **Backend**: Next.js Server API Routes, Node.js, Mongoose
- **Database**: MongoDB Atlas / Supabase PostgreSQL (`supabase/schema.sql`)
- **AI & RAG**: OpenAI API (`gpt-4o-mini`, `text-embedding-3-small`), MongoDB Vector Search, Google Gemini AI
- **Deployment**: Vercel, Docker, Google Cloud Run

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/andyanuj1543-ctrl/studypilot-ai.git
cd studypilot-ai
npm install
```

### 2. Configure Environment Variables
Create `.env.local` in the root directory:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/studypilot?retryWrites=true&w=majority
OPENAI_API_KEY=sk-your_openai_api_key
AUTH_SECRET=studypilot-super-secret-jwt-key
GOOGLE_GEMINI_API_KEY=your_gemini_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🐳 Docker & Container Deployment

```bash
# Build production Docker container
docker build -t studypilot-ai .

# Run container on port 3000
docker run -p 3000:3000 studypilot-ai
```

---

## 📄 License

MIT License © 2026 StudyPilot AI
