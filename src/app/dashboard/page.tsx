'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getStoredSession } from '@/lib/auth-store'
import { getGamificationState } from '@/lib/gamification-store'
import { getCustomSubjects } from '@/lib/custom-subject-store'
import { getStoredNotes } from '@/lib/notes-store'
import type { StudentGamification, CustomSubject, NoteDocument } from '@/lib/types'
import {
  Flame, Zap, Trophy, Target, Clock, Brain, BookOpen, FileText,
  Sparkles, ArrowRight, CheckCircle2, AlertCircle, Plus, UploadCloud
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const [userName, setUserName] = useState('Alex Rivera')
  const [gamification, setGamification] = useState<StudentGamification>(getGamificationState())
  const [subjects, setSubjects] = useState<CustomSubject[]>([])
  const [notes, setNotes] = useState<NoteDocument[]>([])
  const [whatToStudyNow, setWhatToStudyNow] = useState<{
    recommendation: string
    topic: string
    reasoning: string
  } | null>(null)

  useEffect(() => {
    const session = getStoredSession()
    if (session?.name) setUserName(session.name)

    const subs = getCustomSubjects()
    setSubjects(subs)

    const storedNotes = getStoredNotes()
    setNotes(storedNotes)

    const handleGamificationChange = () => setGamification(getGamificationState())
    window.addEventListener('studypilot_gamification_change', handleGamificationChange)
    return () => window.removeEventListener('studypilot_gamification_change', handleGamificationChange)
  }, [])

  useEffect(() => {
    // Fetch AI "What should I study now?" recommendation
    fetch('/api/ai/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'what-now',
        examDate: '2026-09-15',
        performance: {
          overall_progress: 65,
          weak_topics: ['Pipelining Hazards', 'Cache Mapping'],
          strong_topics: ['Logic Gates', 'Registers']
        }
      })
    }).then(res => res.json()).then(data => {
      if (data.recommendation) setWhatToStudyNow(data.recommendation)
    }).catch(err => console.warn('Recommendation fetch warning:', err))
  }, [])

  return (
    <DashboardLayout>
      {/* Top Banner: Greeting & Continue Learning */}
      <div className="bg-gradient-to-r from-violet-900 via-purple-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-lg mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-violet-500/30 border border-violet-400/30 text-violet-200 text-xs font-bold rounded-full flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> AI Study Platform
              </span>
              <span className="text-xs text-slate-300 font-semibold">
                Level {gamification.level} Student
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold">Good morning, {userName} 👋</h1>
            <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-xl">
              Track your preparation progress, complete daily goals, and earn XP with your AI Study Tutor.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/subjects/new')}
              className="px-4 py-3 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Create Custom Subject
            </button>
          </div>
        </div>
      </div>

      {/* Gamification Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold">Study Streak</p>
            <p className="text-xl font-bold text-gray-900">{gamification.streak} Days 🔥</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-violet-100 text-violet-600 rounded-2xl flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold">Total XP Earned</p>
            <p className="text-xl font-bold text-gray-900">{gamification.xp} XP ⚡</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold">Today's Study</p>
            <p className="text-xl font-bold text-gray-900">
              {gamification.daily_goal.study_minutes_completed} / {gamification.daily_goal.study_minutes_target} m
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold">Daily Quizzes</p>
            <p className="text-xl font-bold text-gray-900">
              {gamification.daily_goal.quizzes_completed} / {gamification.daily_goal.quizzes_target} Done
            </p>
          </div>
        </div>
      </div>

      {/* AI Recommendation: What Should I Study Now? */}
      {whatToStudyNow && (
        <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl p-6 border border-violet-200 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-violet-600 text-white rounded-xl flex items-center justify-center font-bold shrink-0 mt-0.5 shadow-sm">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700 bg-violet-100 px-2 py-0.5 rounded">
                AI Focus Recommendation
              </span>
              <h3 className="text-base font-bold text-gray-900 mt-1">{whatToStudyNow.recommendation}</h3>
              <p className="text-xs text-gray-600 mt-0.5">{whatToStudyNow.reasoning}</p>
            </div>
          </div>

          <button
            onClick={() => router.push('/quiz?topic=' + encodeURIComponent(whatToStudyNow.topic))}
            className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl transition-colors shadow-sm whitespace-nowrap"
          >
            Start Recommended Task →
          </button>
        </div>
      )}

      {/* Main Grid: Subjects & Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
        {/* Left: Custom Subjects */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-violet-600" />
              Custom Subjects ({subjects.length})
            </h3>
            <button
              onClick={() => router.push('/subjects')}
              className="text-xs font-bold text-violet-600 hover:underline"
            >
              View All →
            </button>
          </div>

          <div className="space-y-3">
            {subjects.slice(0, 3).map(sub => (
              <div
                key={sub.id}
                onClick={() => router.push(`/subjects/${sub.id}`)}
                className="p-4 rounded-xl border border-gray-100 hover:border-violet-300 bg-white hover:bg-violet-50/30 cursor-pointer transition-all flex items-center justify-between"
              >
                <div>
                  <h4 className="font-bold text-sm text-gray-900">{sub.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {sub.sources.length} materials • Exam: {sub.exam_date || 'Upcoming'}
                  </p>
                </div>
                <span className="text-xs font-bold text-violet-700 bg-violet-100 px-3 py-1 rounded-full">
                  {sub.overall_progress}% Mastered
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Recent Notes & Workspace */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-violet-600" />
              Recent Notes Documents
            </h3>
            <button
              onClick={() => router.push('/notes')}
              className="text-xs font-bold text-violet-600 hover:underline"
            >
              Notes Workspace →
            </button>
          </div>

          <div className="space-y-3">
            {notes.slice(0, 3).map(n => (
              <div
                key={n.id}
                onClick={() => router.push('/notes')}
                className="p-3.5 rounded-xl border border-gray-100 hover:border-gray-300 cursor-pointer transition-all"
              >
                <p className="font-bold text-xs text-gray-900 truncate">{n.title}</p>
                <p className="text-[11px] text-gray-500 truncate mt-0.5">{n.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gamification Achievements Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Unlocked Achievements
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {gamification.achievements.map(ach => (
            <div
              key={ach.id}
              className={`p-3 rounded-xl border text-center ${
                ach.is_unlocked
                  ? 'bg-amber-50/50 border-amber-200 text-amber-950'
                  : 'bg-gray-50 border-gray-100 text-gray-400 opacity-60'
              }`}
            >
              <span className="text-2xl block mb-1">{ach.icon}</span>
              <p className="font-bold text-xs truncate">{ach.title}</p>
              <p className="text-[10px] text-gray-500 mt-0.5 truncate">{ach.description}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
