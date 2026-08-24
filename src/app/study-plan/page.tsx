'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { cn, formatDate, getTaskTypeColor, getTaskTypeIcon, getPriorityColor } from '@/lib/utils'
import type { StudyPlanDay } from '@/lib/types'
import { CheckCircle2, ChevronLeft, ChevronRight, Calendar, RefreshCw } from 'lucide-react'

// Generate demo study plan for the next 30 days
function generateDemoPlan(): StudyPlanDay[] {
  const topics = [
    { name: 'Arrays — Basics & Traversal', type: 'learn' as const, priority: 'medium' as const },
    { name: 'Arrays — Two Pointer Technique', type: 'practice' as const, priority: 'medium' as const },
    { name: 'Linked Lists — Singly Linked List', type: 'learn' as const, priority: 'medium' as const },
    { name: 'Linked Lists — Doubly Linked List', type: 'learn' as const, priority: 'medium' as const },
    { name: 'Binary Trees — Introduction', type: 'learn' as const, priority: 'high' as const },
    { name: 'Binary Trees — Traversals (BFS/DFS)', type: 'learn' as const, priority: 'high' as const },
    { name: 'Binary Trees — Practice Problems', type: 'practice' as const, priority: 'high' as const },
    { name: 'Binary Search Trees', type: 'learn' as const, priority: 'high' as const },
    { name: 'Graphs — Introduction & Representation', type: 'learn' as const, priority: 'high' as const },
    { name: 'Graphs — BFS Algorithm', type: 'learn' as const, priority: 'high' as const },
    { name: 'Graphs — DFS Algorithm', type: 'learn' as const, priority: 'high' as const },
    { name: 'Graphs — Practice Problems', type: 'practice' as const, priority: 'high' as const },
    { name: 'Dynamic Programming — Intro', type: 'learn' as const, priority: 'high' as const },
    { name: 'DP — Fibonacci, Coin Change', type: 'practice' as const, priority: 'high' as const },
    { name: 'DP — Knapsack Problems', type: 'practice' as const, priority: 'high' as const },
    { name: 'Sorting Algorithms', type: 'learn' as const, priority: 'medium' as const },
    { name: 'Searching Algorithms', type: 'learn' as const, priority: 'medium' as const },
    { name: 'Revision — Arrays & Linked Lists', type: 'revision' as const, priority: 'medium' as const },
    { name: 'Revision — Trees & Graphs', type: 'revision' as const, priority: 'high' as const },
    { name: 'Revision — DP & Sorting', type: 'revision' as const, priority: 'high' as const },
    { name: 'Mock Test 1 — Full Syllabus', type: 'test' as const, priority: 'high' as const },
    { name: 'Mock Test 2 — Weak Areas Focus', type: 'test' as const, priority: 'high' as const },
  ]

  const plans: StudyPlanDay[] = []
  const today = new Date()

  for (let i = 0; i < Math.min(topics.length, 22); i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)

    plans.push({
      id: `plan_${i}`,
      exam_id: 'demo',
      user_id: 'demo',
      date: date.toISOString().split('T')[0],
      topic_name: topics[i].name,
      task_type: topics[i].type,
      estimated_hours: topics[i].type === 'test' ? 3 : 2,
      priority: topics[i].priority,
      is_completed: i < 3,
      created_at: new Date().toISOString(),
    })
  }

  return plans
}

const DEMO_PLAN = generateDemoPlan()

export default function StudyPlanPage() {
  const [tasks, setTasks] = useState<StudyPlanDay[]>(DEMO_PLAN)
  const [selectedMonth, setSelectedMonth] = useState(new Date())
  const [view, setView] = useState<'list' | 'calendar'>('list')

  const toggleTask = (taskId: string) => {
    setTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, is_completed: !t.is_completed, completed_at: !t.is_completed ? new Date().toISOString() : undefined } : t
    ))
  }

  const today = new Date().toISOString().split('T')[0]
  const completedCount = tasks.filter(t => t.is_completed).length

  // Group tasks by date
  const tasksByDate = tasks.reduce((acc, task) => {
    if (!acc[task.date]) acc[task.date] = []
    acc[task.date].push(task)
    return acc
  }, {} as Record<string, StudyPlanDay[]>)

  const sortedDates = Object.keys(tasksByDate).sort()

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Study Plan</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {completedCount}/{tasks.length} days completed
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView('list')}
            className={cn(
              'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
              view === 'list' ? 'bg-violet-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            )}
          >
            List
          </button>
          <button
            onClick={() => setView('calendar')}
            className={cn(
              'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
              view === 'calendar' ? 'bg-violet-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            )}
          >
            Calendar
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-bold text-violet-600">
            {Math.round((completedCount / Math.max(tasks.length, 1)) * 100)}%
          </span>
        </div>
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / Math.max(tasks.length, 1)) * 100}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
          <span>{completedCount} completed</span>
          <span>{tasks.length - completedCount} remaining</span>
        </div>
      </div>

      {/* Task Legend */}
      <div className="flex flex-wrap gap-3 mb-6">
        {(['learn', 'practice', 'revision', 'test'] as const).map(type => (
          <div key={type} className={cn('flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full', getTaskTypeColor(type))}>
            <span>{getTaskTypeIcon(type)}</span>
            <span className="capitalize font-medium">{type}</span>
          </div>
        ))}
      </div>

      {view === 'list' ? (
        <div className="space-y-6">
          {sortedDates.map((date) => {
            const dateTasks = tasksByDate[date]
            const isToday = date === today
            const isPast = date < today
            const allDone = dateTasks.every(t => t.is_completed)

            return (
              <div key={date} className={cn(
                'bg-white rounded-2xl border overflow-hidden',
                isToday ? 'border-violet-200 shadow-sm shadow-violet-100' : 'border-gray-100'
              )}>
                {/* Date header */}
                <div className={cn(
                  'px-5 py-3 flex items-center justify-between',
                  isToday ? 'bg-violet-50' : isPast ? 'bg-gray-50' : 'bg-white border-b border-gray-50'
                )}>
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold',
                      isToday ? 'bg-violet-600 text-white' :
                      isPast ? 'bg-gray-200 text-gray-500' :
                      'bg-gray-100 text-gray-700'
                    )}>
                      {formatDate(date, 'd')}
                    </div>
                    <div>
                      <p className={cn('font-semibold text-sm', isToday ? 'text-violet-900' : 'text-gray-900')}>
                        {isToday ? '📌 Today — ' : ''}{formatDate(date, 'EEEE, MMMM d')}
                      </p>
                      <p className="text-xs text-gray-400">
                        {dateTasks.filter(t => t.is_completed).length}/{dateTasks.length} tasks
                        · {dateTasks.reduce((sum, t) => sum + t.estimated_hours, 0)}h total
                      </p>
                    </div>
                  </div>
                  {allDone && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                </div>

                {/* Tasks */}
                <div className="divide-y divide-gray-50">
                  {dateTasks.map((task) => (
                    <div
                      key={task.id}
                      className={cn(
                        'flex items-start gap-3 px-5 py-4 hover:bg-gray-50/50 transition-colors',
                        task.is_completed && 'opacity-60'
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
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className={cn('text-xs px-2 py-0.5 rounded-full', getTaskTypeColor(task.task_type))}>
                            {getTaskTypeIcon(task.task_type)} {task.task_type}
                          </span>
                          <span className={cn('text-xs px-2 py-0.5 rounded-full border', getPriorityColor(task.priority))}>
                            {task.priority}
                          </span>
                          <span className="text-xs text-gray-400">{task.estimated_hours}h</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <CalendarView tasks={tasks} selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} onToggleTask={toggleTask} />
      )}
    </DashboardLayout>
  )
}

function CalendarView({
  tasks,
  selectedMonth,
  onMonthChange,
  onToggleTask,
}: {
  tasks: StudyPlanDay[]
  selectedMonth: Date
  onMonthChange: (date: Date) => void
  onToggleTask: (id: string) => void
}) {
  const tasksByDate = tasks.reduce((acc, task) => {
    if (!acc[task.date]) acc[task.date] = []
    acc[task.date].push(task)
    return acc
  }, {} as Record<string, StudyPlanDay[]>)

  const year = selectedMonth.getFullYear()
  const month = selectedMonth.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date().toISOString().split('T')[0]

  const weeks: (string | null)[][] = []
  let currentWeek: (string | null)[] = Array(firstDay).fill(null)

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    currentWeek.push(dateStr)
    if (currentWeek.length === 7) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null)
    weeks.push(currentWeek)
  }

  const prevMonth = () => onMonthChange(new Date(year, month - 1, 1))
  const nextMonth = () => onMonthChange(new Date(year, month + 1, 1))

  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Month header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <button onClick={prevMonth} className="p-1.5 hover:bg-gray-50 rounded-lg">
          <ChevronLeft className="w-4 h-4 text-gray-500" />
        </button>
        <h2 className="font-semibold text-gray-900">
          {selectedMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h2>
        <button onClick={nextMonth} className="p-1.5 hover:bg-gray-50 rounded-lg">
          <ChevronRight className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {/* Days of week */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="py-2 text-center text-xs font-medium text-gray-400">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div>
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 border-b border-gray-50 last:border-0">
            {week.map((date, di) => {
              if (!date) return <div key={di} className="p-2 min-h-[80px] bg-gray-50/50" />
              const dayTasks = tasksByDate[date] || []
              const isToday = date === today
              const allDone = dayTasks.length > 0 && dayTasks.every(t => t.is_completed)
              const day = parseInt(date.split('-')[2])

              return (
                <div key={di} className={cn(
                  'p-2 min-h-[80px] border-r border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors',
                  isToday && 'bg-violet-50/50'
                )}>
                  <div className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium mb-1',
                    isToday ? 'bg-violet-600 text-white' : 'text-gray-700'
                  )}>
                    {day}
                  </div>
                  <div className="space-y-1">
                    {dayTasks.slice(0, 2).map(task => (
                      <div
                        key={task.id}
                        onClick={() => onToggleTask(task.id)}
                        className={cn(
                          'text-xs px-1.5 py-0.5 rounded cursor-pointer truncate',
                          task.is_completed ? 'bg-green-100 text-green-700 line-through' :
                          task.task_type === 'learn' ? 'bg-blue-50 text-blue-700' :
                          task.task_type === 'practice' ? 'bg-purple-50 text-purple-700' :
                          task.task_type === 'revision' ? 'bg-orange-50 text-orange-700' :
                          'bg-red-50 text-red-700'
                        )}
                      >
                        {task.topic_name.split(' — ')[0]}
                      </div>
                    ))}
                    {dayTasks.length > 2 && (
                      <p className="text-xs text-gray-400">+{dayTasks.length - 2} more</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
