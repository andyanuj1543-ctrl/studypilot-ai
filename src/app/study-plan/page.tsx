'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getCustomSubjects } from '@/lib/custom-subject-store'
import { addStudentXP, updateDailyProgress } from '@/lib/gamification-store'
import type { StudyPlanDay, CustomSubject } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  Calendar, CheckCircle2, Clock, RotateCcw, Plus, Sparkles,
  AlertCircle, Loader2, ArrowRight, BookOpen, Layers
} from 'lucide-react'

export default function StudyPlanPage() {
  const [subjects, setSubjects] = useState<CustomSubject[]>([])
  const [tasks, setTasks] = useState<StudyPlanDay[]>([
    {
      id: 'task_1',
      exam_id: 'exam_1',
      user_id: 'user_1',
      date: new Date().toISOString().split('T')[0],
      topic_name: 'Pipelining & Forwarding Paths',
      task_type: 'learn',
      estimated_hours: 1.5,
      priority: 'high',
      is_completed: false,
      notes: 'Focus on RAW hazards resolution via ALU forwarding.',
      created_at: new Date().toISOString()
    },
    {
      id: 'task_2',
      exam_id: 'exam_1',
      user_id: 'user_1',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      topic_name: 'Cache Mapping & Hit Ratios',
      task_type: 'practice',
      estimated_hours: 2,
      priority: 'high',
      is_completed: false,
      notes: 'Direct mapped vs set-associative cache placement.',
      created_at: new Date().toISOString()
    }
  ])

  const [isGenerating, setIsGenerating] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState('Computer Architecture')
  const [examDate, setExamDate] = useState('2026-09-15')
  const [hoursPerDay, setHoursPerDay] = useState(2)

  useEffect(() => {
    const subs = getCustomSubjects()
    setSubjects(subs)

    try {
      const storedTasks = localStorage.getItem('studypilot_study_tasks')
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks))
      }
    } catch {
      // Ignore fallback
    }
  }, [])

  const saveTasks = (newTasks: StudyPlanDay[]) => {
    setTasks(newTasks)
    try {
      localStorage.setItem('studypilot_study_tasks', JSON.stringify(newTasks))
    } catch {
      // Ignore quota
    }
  }

  const handleToggleComplete = (id: string) => {
    const updated = tasks.map(t => {
      if (t.id === id) {
        const nextState = !t.is_completed
        if (nextState) {
          addStudentXP(20, 'Completed Study Task')
          updateDailyProgress({ tasks: 1, studyMinutes: Math.round(t.estimated_hours * 60) })
        }
        return { ...t, is_completed: nextState }
      }
      return t
    })
    saveTasks(updated)
  }

  const handleRecalculatePlan = async () => {
    setIsGenerating(true)
    try {
      const res = await fetch('/api/ai/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: selectedSubject,
          examDate,
          studyHoursPerDay: hoursPerDay,
          preparationLevel: 'intermediate',
          syllabus: 'Unit 1 CPU Pipeline\nUnit 2 Memory Hierarchy\nUnit 3 I/O Subsystem'
        })
      })

      if (res.ok) {
        const data = await res.json()
        const daily = data.plan?.dailyPlan || []
        const newTasks: StudyPlanDay[] = daily.map((d: any, i: number) => ({
          id: `task_gen_${i}`,
          exam_id: 'exam_1',
          user_id: 'user_1',
          date: d.date,
          topic_name: d.topicName,
          task_type: d.taskType,
          estimated_hours: d.estimatedHours,
          priority: d.priority,
          is_completed: false,
          notes: d.notes,
          created_at: new Date().toISOString()
        }))
        saveTasks(newTasks)
        addStudentXP(15, 'Recalculated Adaptive Study Schedule')
      }
    } catch (err) {
      console.error('Plan recalculation error:', err)
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Calendar className="w-7 h-7 text-violet-600" />
            Interactive Study Plan
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Adaptive daily study schedule with automatic rescheduling on missed tasks
          </p>
        </div>

        <button
          onClick={handleRecalculatePlan}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-md shadow-violet-200"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
          {isGenerating ? 'Recalculating...' : 'Recalculate Adaptive Plan'}
        </button>
      </div>

      {/* Plan Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-600" />
            Plan Controls
          </h3>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Subject</label>
            <select
              value={selectedSubject}
              onChange={e => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl outline-none font-medium"
            >
              <option value="Computer Architecture">Computer Architecture</option>
              <option value="Quantum Computing">Quantum Computing</option>
              {subjects.map(s => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Target Exam Date</label>
            <input
              type="date"
              value={examDate}
              onChange={e => setExamDate(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Daily Available Hours</label>
            <input
              type="number"
              min={1}
              max={8}
              value={hoursPerDay}
              onChange={e => setHoursPerDay(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl outline-none"
            />
          </div>
        </div>

        {/* Task List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-4">Daily Task Schedule ({tasks.length})</h3>

            <div className="space-y-3">
              {tasks.map(t => (
                <div
                  key={t.id}
                  className={cn(
                    'p-4 rounded-xl border transition-all flex items-center justify-between gap-4',
                    t.is_completed
                      ? 'bg-gray-50 border-gray-200 opacity-75'
                      : 'bg-white border-violet-100 hover:border-violet-300 shadow-xs'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleComplete(t.id)}
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center border transition-all',
                        t.is_completed ? 'bg-green-600 border-green-600 text-white' : 'border-gray-300 hover:border-violet-500'
                      )}
                    >
                      {t.is_completed && <CheckCircle2 className="w-4 h-4" />}
                    </button>

                    <div>
                      <p className={cn('font-bold text-sm text-gray-900', t.is_completed && 'line-through text-gray-500')}>
                        {t.topic_name}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Date: {t.date} • {t.estimated_hours}h • Type:{' '}
                        <span className="font-semibold text-violet-600 uppercase">{t.task_type}</span>
                      </p>
                    </div>
                  </div>

                  <span className={cn(
                    'px-2 py-0.5 text-[10px] font-bold rounded uppercase',
                    t.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                  )}>
                    {t.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
