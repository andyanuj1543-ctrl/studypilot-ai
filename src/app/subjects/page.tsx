'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getCustomSubjects, deleteCustomSubject } from '@/lib/custom-subject-store'
import type { CustomSubject } from '@/lib/types'
import { getDaysUntil, formatDate } from '@/lib/utils'
import { Plus, BookOpen, Clock, Calendar, Sparkles, Trash2, ArrowRight, Layers, FileText, CheckCircle2, ChevronRight } from 'lucide-react'

const PREDEFINED_SUBJECTS = [
  {
    id: 'pred_dsa',
    name: 'Data Structures & Algorithms',
    icon: '💻',
    color: '#6366f1',
    progress: 68,
    examDate: '2026-09-15',
    topicsCount: 20,
    nextTask: 'Binary Trees — Traversals',
  },
  {
    id: 'pred_ml',
    name: 'Machine Learning',
    icon: '🤖',
    color: '#8b5cf6',
    progress: 45,
    examDate: '2026-10-01',
    topicsCount: 16,
    nextTask: 'Neural Networks & Backprop',
  },
  {
    id: 'pred_physics',
    name: 'Physics & Mechanics',
    icon: '⚡',
    color: '#06b6d4',
    progress: 30,
    examDate: '2026-10-15',
    topicsCount: 14,
    nextTask: 'Thermodynamics & Heat Transfer',
  },
]

export default function SubjectLibraryPage() {
  const router = useRouter()
  const [customSubjects, setCustomSubjects] = useState<CustomSubject[]>([])

  useEffect(() => {
    setCustomSubjects(getCustomSubjects())
    const update = () => setCustomSubjects(getCustomSubjects())
    window.addEventListener('studypilot_subject_change', update)
    return () => window.removeEventListener('studypilot_subject_change', update)
  }, [])

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteCustomSubject(id)
    }
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subject Library</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage predefined and custom study subjects built from your own materials</p>
        </div>
        <Link
          href="/subjects/new"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-medium px-5 py-3 rounded-xl hover:opacity-90 transition-opacity shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Create Custom Subject
        </Link>
      </div>

      {/* MY SUBJECTS - Custom Section */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-600" />
            <h2 className="text-lg font-bold text-gray-900">Custom Subjects ({customSubjects.length})</h2>
          </div>
          <span className="text-xs text-gray-400">Content-Agnostic & Ingestion-Powered</span>
        </div>

        {customSubjects.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center">
            <div className="w-12 h-12 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-6 h-6 text-violet-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">No Custom Subjects Yet</h3>
            <p className="text-sm text-gray-500 max-w-md mx-auto mb-4">
              Upload your own PPTs, PDFs, lecture notes, or web articles to create a customized study system for any subject!
            </p>
            <Link
              href="/subjects/new"
              className="inline-flex items-center gap-2 bg-violet-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-violet-700 transition-colors"
            >
              <Plus className="w-4 h-4" /> Create Your First Custom Subject
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {customSubjects.map((subject) => {
              const daysLeft = getDaysUntil(subject.exam_date)
              const totalUnits = subject.units.length
              const totalTopics = subject.units.reduce((sum, u) => sum + u.topics.length, 0)
              const completedTopics = subject.units.reduce((sum, u) => sum + u.topics.filter(t => t.is_completed).length, 0)

              return (
                <div
                  key={subject.id}
                  className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Top bar */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                          style={{ backgroundColor: `${subject.color}15`, color: subject.color }}
                        >
                          {subject.icon || '📚'}
                        </div>
                        <div>
                          <span className="text-xs bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full font-medium border border-violet-100">
                            Custom Subject
                          </span>
                          <h3 className="font-bold text-gray-900 text-base mt-1 line-clamp-1 group-hover:text-violet-600 transition-colors">
                            {subject.name}
                          </h3>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(subject.id, subject.name)}
                        className="text-gray-300 hover:text-red-500 p-1 transition-colors"
                        title="Delete subject"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Description */}
                    {subject.description && (
                      <p className="text-xs text-gray-500 mb-4 line-clamp-2 leading-relaxed">
                        {subject.description}
                      </p>
                    )}

                    {/* Progress Bar */}
                    <div className="mb-4 bg-gray-50 p-3 rounded-xl">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                        <span className="text-gray-600">Preparation Progress</span>
                        <span className="text-violet-600 font-bold">{subject.overall_progress}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-500"
                          style={{ width: `${subject.overall_progress}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-400 mt-2">
                        <span>{completedTopics}/{totalTopics} topics</span>
                        <span>{totalUnits} Units</span>
                      </div>
                    </div>

                    {/* Key Stats */}
                    <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                      <div className="bg-gray-50 p-2.5 rounded-lg">
                        <span className="text-gray-400 block mb-0.5">Exam Date</span>
                        <span className="font-semibold text-gray-800">
                          {daysLeft > 0 ? `${daysLeft} days left` : 'Exam today!'}
                        </span>
                      </div>
                      <div className="bg-gray-50 p-2.5 rounded-lg">
                        <span className="text-gray-400 block mb-0.5">Sources</span>
                        <span className="font-semibold text-gray-800 flex items-center gap-1">
                          <FileText className="w-3 h-3 text-violet-500" />
                          {subject.sources.length} uploaded
                        </span>
                      </div>
                    </div>

                    {/* Weak topics alert if present */}
                    {subject.weak_topics.length > 0 && (
                      <div className="bg-red-50 border border-red-100 rounded-xl p-2.5 mb-4 text-xs">
                        <span className="font-semibold text-red-700">Weak Topics: </span>
                        <span className="text-red-600">{subject.weak_topics.slice(0, 2).join(', ')}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <Link
                    href={`/subjects/${subject.id}`}
                    className="w-full bg-gray-50 hover:bg-violet-50 text-gray-700 hover:text-violet-700 font-semibold text-sm py-2.5 rounded-xl border border-gray-200 hover:border-violet-200 transition-all flex items-center justify-center gap-2 mt-2"
                  >
                    Open Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* MY SUBJECTS - Predefined Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-gray-500" />
          <h2 className="text-lg font-bold text-gray-900">Predefined Subjects</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PREDEFINED_SUBJECTS.map((subject) => (
            <div
              key={subject.id}
              className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                    style={{ backgroundColor: `${subject.color}15`, color: subject.color }}
                  >
                    {subject.icon}
                  </div>
                  <div>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                      Standard
                    </span>
                    <h3 className="font-bold text-gray-900 text-base mt-1 line-clamp-1">
                      {subject.name}
                    </h3>
                  </div>
                </div>

                <div className="mb-4 bg-gray-50 p-3 rounded-xl">
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-gray-600">Progress</span>
                    <span className="text-indigo-600 font-bold">{subject.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${subject.progress}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    Next Task: <span className="text-gray-700 font-medium">{subject.nextTask}</span>
                  </div>
                </div>
              </div>

              <Link
                href={`/syllabus?subject=${encodeURIComponent(subject.name)}`}
                className="w-full bg-white hover:bg-gray-50 text-gray-700 font-medium text-sm py-2.5 rounded-xl border border-gray-200 transition-colors flex items-center justify-center gap-2"
              >
                View Syllabus
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
