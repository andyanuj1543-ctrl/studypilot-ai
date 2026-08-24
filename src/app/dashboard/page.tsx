'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Clock, BookOpen, Target, Flame, Trophy, TrendingUp,
  AlertCircle, CheckCircle2, Zap, Plus, ChevronRight, Brain,
  Calendar, BarChart3
} from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { cn, getDaysUntil, formatDate, getTaskTypeColor, getTaskTypeIcon } from '@/lib/utils'
import type { StudyPlanDay, PerformanceSnapshot, AIRecommendation } from '@/lib/types'

// Demo data for when no real data is available
const DEMO_PERFORMANCE: PerformanceSnapshot = {
  user_id: 'demo',
  exam_id: 'demo-exam',
  overall_progress: 42,
  topics_completed: 8,
  topics_total: 20,
  weak_topics: ['Binary Trees', 'Dynamic Programming', 'Graphs'],
  strong_topics: ['Arrays', 'Linked Lists', 'Sorting'],
  current_streak: 5,
  total_hours_studied: 24,
  avg_quiz_score: 68,
  last_updated: new Date().toISOString(),
}

const DEMO_TASKS: StudyPlanDay[] = [
  {
    id: '1', exam_id: 'demo', user_id: 'demo',
    date: new Date().toISOString().split('T')[0],
    topic_name: 'Binary Trees — Traversals',
    task_type: 'learn', estimated_hours: 1.5,
    priority: 'high', is_completed: false, created_at: new Date().toISOString()
  },
  {
    id: '2', exam_id: 'demo', user_id: 'demo',
    date: new Date().toISOString().split('T')[0],
    topic_name: 'Arrays — Practice Problems',
    task_type: 'practice', estimated_hours: 0.5,
    priority: 'medium', is_completed: true, created_at: new Date().toISOString()
  },
  {
    id: '3', exam_id: 'demo', user_id: 'demo',
    date: new Date().toISOString().split('T')[0],
    topic_name: 'Graphs — BFS & DFS',
    task_type: 'learn', estimated_hours: 1,
    priority: 'high', is_completed: false, created_at: new Date().toISOString()
  },
]

const DEMO_RECOMMENDATIONS: AIRecommendation[] = [
  {
    id: '1', user_id: 'demo', exam_id: 'demo',
    recommendation_type: 'weak_topic',
    title: 'Focus on Binary Trees today',
    description: 'You\'ve attempted Binary Trees twice with only 45% average. Spend at least 90 minutes on tree traversals today.',
    priority: 'high', is_dismissed: false, created_at: new Date().toISOString()
  },
  {
    id: '2', user_id: 'demo', exam_id: 'demo',
    recommendation_type: 'general',
    title: 'Schedule a practice test this week',
    description: 'You haven\'t taken a mock test yet. With 22 days left, it\'s time to test your overall understanding.',
    priority: 'medium', is_dismissed: false, created_at: new Date().toISOString()
  },
]

const DEMO_EXAM = {
  exam_name: 'Data Structures & Algorithms',
  exam_date: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  subject: { name: 'DSA', color: '#6366f1' }
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  iconColor,
  iconBg,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  sub?: string
  iconColor: string
  iconBg: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-0.5">{value}</p>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

function ExamCountdown({ examDate, examName }: { examDate: string; examName: string }) {
  const daysLeft = getDaysUntil(examDate)
  const urgency = daysLeft <= 7 ? 'text-red-600 bg-red-50 border-red-100' : daysLeft <= 14 ? 'text-amber-600 bg-amber-50 border-amber-100' : 'text-violet-600 bg-violet-50 border-violet-100'

  return (
    <div className={`rounded-2xl border p-5 ${urgency}`}>
      <div className="flex items-center gap-2 mb-1">
        <Calendar className="w-4 h-4" />
        <span className="text-xs font-semibold uppercase tracking-wide">Next Exam</span>
      </div>
      <p className="text-3xl font-bold mb-0.5">
        {daysLeft > 0 ? `${daysLeft} days` : daysLeft === 0 ? 'Today!' : 'Past'}
      </p>
      <p className="text-sm font-medium opacity-80">{examName}</p>
      <p className="text-xs opacity-60 mt-0.5">{formatDate(examDate)}</p>
    </div>
  )
}

function DashboardContent() {
  const searchParams = useSearchParams()
  const isGoogle = searchParams.get('provider') === 'google'
  const isDemo = searchParams.get('demo') === 'true' || isGoogle
  const userName = isGoogle ? 'Google User' : isDemo ? 'Demo User' : undefined
  const userEmail = isGoogle ? 'alex.study@gmail.com' : isDemo ? 'demo@studypilot.ai' : undefined
  const [tasks, setTasks] = useState<StudyPlanDay[]>(DEMO_TASKS)
  const [performance] = useState<PerformanceSnapshot>(DEMO_PERFORMANCE)
  const [recommendations] = useState<AIRecommendation[]>(DEMO_RECOMMENDATIONS)
  const [whatNow, setWhatNow] = useState<{ recommendation: string; topic: string; estimatedMinutes: number } | null>(null)
  const [loadingWhatNow, setLoadingWhatNow] = useState(false)
  const [dismissedRecs, setDismissedRecs] = useState<Set<string>>(new Set())

  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, is_completed: !t.is_completed } : t
    ))
  }

  const getWhatToStudyNow = async () => {
    setLoadingWhatNow(true)
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'what-now',
          performance,
          todaysTasks: tasks,
          examDate: DEMO_EXAM.exam_date,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setWhatNow(data.recommendation)
      }
    } catch (err) {
      console.error('What now error:', err)
    } finally {
      setLoadingWhatNow(false)
    }
  }

  const weeklyData = [
    { day: 'Mon', hours: 2 },
    { day: 'Tue', hours: 1.5 },
    { day: 'Wed', hours: 2 },
    { day: 'Thu', hours: 0 },
    { day: 'Fri', hours: 2 },
    { day: 'Sat', hours: 1.5 },
    { day: 'Sun', hours: 2 },
  ]
  const maxHours = Math.max(...weeklyData.map(d => d.hours))

  return (
    <DashboardLayout userName={userName} userEmail={userEmail}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {isDemo && <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-xs px-2 py-0.5 rounded-full border border-amber-200 mr-2">Demo Mode</span>}
            {formatDate(new Date().toISOString(), 'EEEE, MMMM d')}
          </p>
        </div>
        <Link
          href="/agent"
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          New Study Plan
        </Link>
      </div>

      {/* What to study CTA */}
      <div className="mb-6">
        <button
          onClick={getWhatToStudyNow}
          disabled={loadingWhatNow}
          className="w-full flex items-center justify-between bg-gradient-to-r from-violet-600 to-purple-700 text-white rounded-2xl p-5 hover:opacity-95 transition-opacity disabled:opacity-80"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <div className="text-left">
              <p className="font-bold text-lg">What should I study now?</p>
              <p className="text-violet-200 text-sm">
                {loadingWhatNow ? 'AI is thinking...' : 
                  whatNow ? whatNow.recommendation :
                  'Click for an instant AI recommendation'}
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-violet-300" />
        </button>

        {whatNow && (
          <div className="mt-3 bg-violet-50 border border-violet-100 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Brain className="w-5 h-5 text-violet-600 mt-0.5" />
              <div>
                <p className="font-semibold text-violet-900">{whatNow.topic}</p>
                <p className="text-sm text-violet-700 mt-0.5">Estimated time: {whatNow.estimatedMinutes} minutes</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Top grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <ExamCountdown examDate={DEMO_EXAM.exam_date} examName={DEMO_EXAM.exam_name} />
        
        <StatCard
          icon={TrendingUp}
          label="Overall Progress"
          value={`${performance.overall_progress}%`}
          sub={`${performance.topics_completed}/${performance.topics_total} topics`}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />
        <StatCard
          icon={Flame}
          label="Current Streak"
          value={`${performance.current_streak} days`}
          sub="Keep it up! 🔥"
          iconColor="text-orange-500"
          iconBg="bg-orange-50"
        />
        <StatCard
          icon={Clock}
          label="Hours Studied"
          value={`${performance.total_hours_studied}h`}
          sub="Total this plan"
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
      </div>

      {/* Second row stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard
          icon={BookOpen}
          label="Topics Completed"
          value={performance.topics_completed}
          sub={`of ${performance.topics_total} total`}
          iconColor="text-violet-600"
          iconBg="bg-violet-50"
        />
        <StatCard
          icon={Trophy}
          label="Avg Quiz Score"
          value={`${performance.avg_quiz_score}%`}
          sub="Across all quizzes"
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
        <StatCard
          icon={Target}
          label="Weak Topics"
          value={performance.weak_topics.length}
          sub="Need more attention"
          iconColor="text-red-500"
          iconBg="bg-red-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's tasks */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900">Today&apos;s Tasks</h2>
              <Link href="/study-plan" className="text-xs text-violet-600 hover:text-violet-700 font-medium">
                View all →
              </Link>
            </div>

            {tasks.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-3">No tasks for today</p>
                <Link href="/agent" className="text-sm text-violet-600 font-medium">
                  Create a study plan →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      'flex items-start gap-3 p-4 rounded-xl border transition-all',
                      task.is_completed
                        ? 'bg-gray-50 border-gray-100 opacity-60'
                        : 'bg-white border-gray-100 hover:border-gray-200'
                    )}
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={cn(
                        'w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all',
                        task.is_completed
                          ? 'bg-green-500 border-green-500'
                          : 'border-gray-300 hover:border-violet-400'
                      )}
                    >
                      {task.is_completed && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        'font-medium text-sm',
                        task.is_completed ? 'line-through text-gray-400' : 'text-gray-900'
                      )}>
                        {task.topic_name}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn('text-xs px-2 py-0.5 rounded-full', getTaskTypeColor(task.task_type))}>
                          {getTaskTypeIcon(task.task_type)} {task.task_type}
                        </span>
                        <span className="text-xs text-gray-400">{task.estimated_hours}h</span>
                      </div>
                    </div>

                    {task.priority === 'high' && (
                      <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-medium border border-red-100">
                        High priority
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-gray-50">
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span>{tasks.filter(t => t.is_completed).length}/{tasks.length} completed</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all"
                      style={{ width: `${(tasks.filter(t => t.is_completed).length / Math.max(tasks.length, 1)) * 100}%` }}
                    />
                  </div>
                  <span className="font-medium">
                    {Math.round((tasks.filter(t => t.is_completed).length / Math.max(tasks.length, 1)) * 100)}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Weekly hours mini chart */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-gray-900">This Week</h2>
              <Link href="/analytics" className="text-xs text-violet-600 font-medium">View analytics →</Link>
            </div>
            <div className="flex items-end gap-2 h-16">
              {weeklyData.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full bg-violet-100 rounded-t-md"
                    style={{ height: `${(d.hours / maxHours) * 56}px` }}
                  >
                    <div
                      className="w-full bg-gradient-to-t from-violet-600 to-purple-500 rounded-t-md h-full"
                    />
                  </div>
                  <span className="text-xs text-gray-400">{d.day}</span>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-3">
              Total this week: <span className="font-semibold text-gray-900">11 hours</span>
            </p>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* AI Recommendations */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-4 h-4 text-violet-600" />
              <h2 className="font-bold text-gray-900">AI Recommendations</h2>
            </div>
            <div className="space-y-3">
              {recommendations
                .filter(r => !dismissedRecs.has(r.id))
                .map((rec) => (
                <div key={rec.id} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-900 mb-1">{rec.title}</p>
                      <p className="text-xs text-gray-500 leading-relaxed">{rec.description}</p>
                    </div>
                    <button
                      onClick={() => setDismissedRecs(prev => new Set([...prev, rec.id]))}
                      className="text-gray-300 hover:text-gray-500 text-lg leading-none flex-shrink-0"
                    >
                      ×
                    </button>
                  </div>
                  <div className="mt-2">
                    <span className={cn(
                      'text-xs px-2 py-0.5 rounded-full',
                      rec.priority === 'high' ? 'bg-red-50 text-red-600' :
                      rec.priority === 'medium' ? 'bg-amber-50 text-amber-600' :
                      'bg-green-50 text-green-600'
                    )}>
                      {rec.priority} priority
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weak Topics */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <h2 className="font-bold text-gray-900">Weak Topics</h2>
            </div>
            <div className="space-y-2">
              {performance.weak_topics.map((topic) => (
                <div key={topic} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                  <span className="text-sm text-gray-700">{topic}</span>
                  <Link
                    href={`/quiz?topic=${encodeURIComponent(topic)}`}
                    className="text-xs text-violet-600 font-medium hover:text-violet-700"
                  >
                    Practice →
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { label: 'Take a quiz', href: '/quiz', icon: Trophy, color: 'text-amber-600' },
                { label: 'View study plan', href: '/study-plan', icon: Calendar, color: 'text-blue-600' },
                { label: 'See analytics', href: '/analytics', icon: BarChart3, color: 'text-green-600' },
              ].map((action) => {
                const Icon = action.icon
                return (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors group"
                  >
                    <Icon className={`w-4 h-4 ${action.color}`} />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">{action.label}</span>
                    <ChevronRight className="w-3 h-3 text-gray-400 ml-auto" />
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLayout><div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" /></div></DashboardLayout>}>
      <DashboardContent />
    </Suspense>
  )
}
