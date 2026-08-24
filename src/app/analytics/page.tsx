'use client'

import { DashboardLayout } from '@/components/layout/DashboardLayout'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Legend
} from 'recharts'

const weeklyData = [
  { week: 'Week 1', hours: 8, topics: 3, quizScore: 62 },
  { week: 'Week 2', hours: 11, topics: 5, quizScore: 68 },
  { week: 'Week 3', hours: 13, topics: 6, quizScore: 74 },
  { week: 'Week 4', hours: 15, topics: 7, quizScore: 71 },
  { week: 'Week 5', hours: 12, topics: 5, quizScore: 78 },
  { week: 'Week 6', hours: 14, topics: 6, quizScore: 82 },
]

const topicData = [
  { topic: 'Arrays', completed: 100, score: 88 },
  { topic: 'Linked Lists', completed: 100, score: 82 },
  { topic: 'Trees', completed: 60, score: 65 },
  { topic: 'Graphs', completed: 40, score: 58 },
  { topic: 'DP', completed: 30, score: 52 },
  { topic: 'Sorting', completed: 75, score: 79 },
  { topic: 'Searching', completed: 80, score: 85 },
]

const radarData = [
  { subject: 'Arrays', score: 88, fullMark: 100 },
  { subject: 'Linked Lists', score: 82, fullMark: 100 },
  { subject: 'Trees', score: 65, fullMark: 100 },
  { subject: 'Graphs', score: 58, fullMark: 100 },
  { subject: 'DP', score: 52, fullMark: 100 },
  { subject: 'Sorting', score: 79, fullMark: 100 },
]

const consistencyData = [
  { day: 'Mon', studied: true },
  { day: 'Tue', studied: true },
  { day: 'Wed', studied: false },
  { day: 'Thu', studied: true },
  { day: 'Fri', studied: true },
  { day: 'Sat', studied: true },
  { day: 'Sun', studied: false },
]

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <p className={`text-3xl font-bold ${color} mb-1`}>{value}</p>
      <p className="text-sm font-medium text-gray-700">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  )
}

export default function AnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Track your study performance and progress</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Hours Studied" value="73h" sub="This study plan" color="text-violet-600" />
        <StatCard label="Topics Completed" value="8/20" sub="40% of syllabus" color="text-blue-600" />
        <StatCard label="Avg Quiz Score" value="72%" sub="Across 12 quizzes" color="text-green-600" />
        <StatCard label="Current Streak" value="5 days" sub="Personal best: 8" color="text-orange-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Weekly hours chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-900 mb-4">Weekly Study Hours</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} />
              <Area type="monotone" dataKey="hours" stroke="#7c3aed" strokeWidth={2} fill="url(#hoursGrad)" dot={{ r: 4, fill: '#7c3aed' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quiz scores trend */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-900 mb-4">Quiz Score Trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
              <Area type="monotone" dataKey="quizScore" name="Score %" stroke="#22c55e" strokeWidth={2} fill="url(#scoreGrad)" dot={{ r: 4, fill: '#22c55e' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Topic completion */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-900 mb-4">Topic Completion</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topicData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="topic" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={70} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
              <Bar dataKey="completed" name="Completed %" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar chart - topic mastery */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-gray-900 mb-4">Topic Mastery</h2>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
              <Radar name="Score" dataKey="score" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Study consistency calendar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
        <h2 className="font-bold text-gray-900 mb-4">Study Consistency — This Week</h2>
        <div className="flex items-center gap-3">
          {consistencyData.map((d) => (
            <div key={d.day} className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold ${
                d.studied
                  ? 'bg-gradient-to-br from-violet-500 to-purple-500 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {d.studied ? '✓' : '○'}
              </div>
              <span className="text-xs text-gray-500">{d.day}</span>
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 mt-4">
          5/7 days studied this week · <span className="text-violet-600 font-medium">Keep up the great work! 🔥</span>
        </p>
      </div>

      {/* Strong vs Weak */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-green-700 mb-3 flex items-center gap-2">
            <span>💪</span> Strong Topics
          </h2>
          <div className="space-y-2">
            {topicData.filter(t => t.score >= 75).map(t => (
              <div key={t.topic} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{t.topic}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-400 rounded-full" style={{ width: `${t.score}%` }} />
                  </div>
                  <span className="text-xs font-medium text-green-600">{t.score}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h2 className="font-bold text-red-600 mb-3 flex items-center gap-2">
            <span>📚</span> Needs More Work
          </h2>
          <div className="space-y-2">
            {topicData.filter(t => t.score < 75).map(t => (
              <div key={t.topic} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{t.topic}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${t.score < 60 ? 'bg-red-400' : 'bg-yellow-400'}`} style={{ width: `${t.score}%` }} />
                  </div>
                  <span className={`text-xs font-medium ${t.score < 60 ? 'text-red-600' : 'text-yellow-600'}`}>{t.score}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
