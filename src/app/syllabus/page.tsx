'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { cn, getPriorityColor, getDifficultyColor } from '@/lib/utils'
import { Plus, ChevronDown, ChevronRight, Loader2, Upload, Trash2, Brain, BookOpen } from 'lucide-react'
import type { SyllabusTopic } from '@/lib/types'

const DEMO_SYLLABUS: SyllabusTopic[] = [
  {
    id: '1', exam_id: 'demo', subject_id: 'demo', name: 'Arrays & Strings',
    level: 1, priority: 'medium', difficulty: 'easy', estimated_hours: 4,
    is_completed: true, is_weak: false, completion_percentage: 100, order_index: 0,
    created_at: new Date().toISOString(),
    children: [
      { id: '1a', exam_id: 'demo', subject_id: 'demo', name: 'Array Basics', parent_id: '1', level: 2, priority: 'medium', difficulty: 'easy', estimated_hours: 1, is_completed: true, is_weak: false, completion_percentage: 100, order_index: 0, created_at: new Date().toISOString() },
      { id: '1b', exam_id: 'demo', subject_id: 'demo', name: 'Two Pointer Technique', parent_id: '1', level: 2, priority: 'medium', difficulty: 'easy', estimated_hours: 1.5, is_completed: true, is_weak: false, completion_percentage: 100, order_index: 1, created_at: new Date().toISOString() },
      { id: '1c', exam_id: 'demo', subject_id: 'demo', name: 'Sliding Window', parent_id: '1', level: 2, priority: 'medium', difficulty: 'medium', estimated_hours: 1.5, is_completed: false, is_weak: false, completion_percentage: 50, order_index: 2, created_at: new Date().toISOString() },
    ]
  },
  {
    id: '2', exam_id: 'demo', subject_id: 'demo', name: 'Linked Lists',
    level: 1, priority: 'medium', difficulty: 'medium', estimated_hours: 5,
    is_completed: true, is_weak: false, completion_percentage: 100, order_index: 1,
    created_at: new Date().toISOString(),
    children: [
      { id: '2a', exam_id: 'demo', subject_id: 'demo', name: 'Singly Linked List', parent_id: '2', level: 2, priority: 'medium', difficulty: 'medium', estimated_hours: 2, is_completed: true, is_weak: false, completion_percentage: 100, order_index: 0, created_at: new Date().toISOString() },
      { id: '2b', exam_id: 'demo', subject_id: 'demo', name: 'Doubly Linked List', parent_id: '2', level: 2, priority: 'low', difficulty: 'medium', estimated_hours: 1.5, is_completed: true, is_weak: false, completion_percentage: 100, order_index: 1, created_at: new Date().toISOString() },
      { id: '2c', exam_id: 'demo', subject_id: 'demo', name: 'Circular Linked List', parent_id: '2', level: 2, priority: 'low', difficulty: 'medium', estimated_hours: 1.5, is_completed: false, is_weak: false, completion_percentage: 0, order_index: 2, created_at: new Date().toISOString() },
    ]
  },
  {
    id: '3', exam_id: 'demo', subject_id: 'demo', name: 'Trees',
    level: 1, priority: 'high', difficulty: 'hard', estimated_hours: 10,
    is_completed: false, is_weak: true, completion_percentage: 30, order_index: 2,
    created_at: new Date().toISOString(),
    children: [
      { id: '3a', exam_id: 'demo', subject_id: 'demo', name: 'Binary Trees', parent_id: '3', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 3, is_completed: false, is_weak: true, completion_percentage: 40, order_index: 0, created_at: new Date().toISOString() },
      { id: '3b', exam_id: 'demo', subject_id: 'demo', name: 'Binary Search Trees', parent_id: '3', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 3, is_completed: false, is_weak: false, completion_percentage: 20, order_index: 1, created_at: new Date().toISOString() },
      { id: '3c', exam_id: 'demo', subject_id: 'demo', name: 'AVL & Red-Black Trees', parent_id: '3', level: 2, priority: 'medium', difficulty: 'hard', estimated_hours: 4, is_completed: false, is_weak: false, completion_percentage: 0, order_index: 2, created_at: new Date().toISOString() },
    ]
  },
  {
    id: '4', exam_id: 'demo', subject_id: 'demo', name: 'Graphs',
    level: 1, priority: 'high', difficulty: 'hard', estimated_hours: 12,
    is_completed: false, is_weak: true, completion_percentage: 20, order_index: 3,
    created_at: new Date().toISOString(),
    children: [
      { id: '4a', exam_id: 'demo', subject_id: 'demo', name: 'Graph Representation', parent_id: '4', level: 2, priority: 'high', difficulty: 'medium', estimated_hours: 2, is_completed: false, is_weak: false, completion_percentage: 50, order_index: 0, created_at: new Date().toISOString() },
      { id: '4b', exam_id: 'demo', subject_id: 'demo', name: 'BFS & DFS', parent_id: '4', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 4, is_completed: false, is_weak: true, completion_percentage: 20, order_index: 1, created_at: new Date().toISOString() },
      { id: '4c', exam_id: 'demo', subject_id: 'demo', name: 'Shortest Path Algorithms', parent_id: '4', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 4, is_completed: false, is_weak: false, completion_percentage: 0, order_index: 2, created_at: new Date().toISOString() },
    ]
  },
  {
    id: '5', exam_id: 'demo', subject_id: 'demo', name: 'Dynamic Programming',
    level: 1, priority: 'high', difficulty: 'hard', estimated_hours: 15,
    is_completed: false, is_weak: true, completion_percentage: 15, order_index: 4,
    created_at: new Date().toISOString(),
    children: [
      { id: '5a', exam_id: 'demo', subject_id: 'demo', name: 'Memoization vs Tabulation', parent_id: '5', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 3, is_completed: false, is_weak: false, completion_percentage: 30, order_index: 0, created_at: new Date().toISOString() },
      { id: '5b', exam_id: 'demo', subject_id: 'demo', name: 'Classic DP Problems', parent_id: '5', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 6, is_completed: false, is_weak: true, completion_percentage: 10, order_index: 1, created_at: new Date().toISOString() },
      { id: '5c', exam_id: 'demo', subject_id: 'demo', name: 'Advanced DP Patterns', parent_id: '5', level: 2, priority: 'medium', difficulty: 'hard', estimated_hours: 6, is_completed: false, is_weak: false, completion_percentage: 0, order_index: 2, created_at: new Date().toISOString() },
    ]
  },
]

function TopicRow({ topic, depth = 0 }: { topic: SyllabusTopic; depth?: number }) {
  const [expanded, setExpanded] = useState(depth === 0)

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-2 py-2.5 px-3 rounded-xl hover:bg-gray-50 cursor-pointer group transition-colors',
          topic.is_weak && 'bg-red-50/50 hover:bg-red-50'
        )}
        style={{ paddingLeft: `${12 + depth * 20}px` }}
        onClick={() => topic.children?.length && setExpanded(!expanded)}
      >
        {topic.children?.length ? (
          <div className="text-gray-400">
            {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </div>
        ) : (
          <div className="w-4 h-4 flex items-center justify-center">
            <div className={cn(
              'w-1.5 h-1.5 rounded-full',
              topic.is_completed ? 'bg-green-500' : topic.is_weak ? 'bg-red-400' : 'bg-gray-300'
            )} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn(
              'text-sm font-medium truncate',
              topic.is_completed ? 'text-gray-400 line-through' : 'text-gray-900'
            )}>
              {topic.name}
            </span>
            {topic.is_weak && (
              <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded flex-shrink-0">Weak</span>
            )}
          </div>
          {depth === 0 && (
            <div className="flex items-center gap-3 mt-1">
              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={cn('h-full rounded-full', topic.completion_percentage >= 100 ? 'bg-green-400' : topic.completion_percentage > 0 ? 'bg-violet-400' : 'bg-gray-200')}
                  style={{ width: `${topic.completion_percentage}%` }}
                />
              </div>
              <span className="text-xs text-gray-400">{topic.completion_percentage}%</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className={cn('text-xs px-2 py-0.5 rounded-full', getPriorityColor(topic.priority))}>
            {topic.priority}
          </span>
          <span className={cn('text-xs px-2 py-0.5 rounded-full', getDifficultyColor(topic.difficulty))}>
            {topic.difficulty}
          </span>
          <span className="text-xs text-gray-400">{topic.estimated_hours}h</span>
        </div>
      </div>

      {expanded && topic.children?.map(child => (
        <TopicRow key={child.id} topic={child} depth={depth + 1} />
      ))}
    </div>
  )
}

export default function SyllabusPage() {
  const [topics, setTopics] = useState<SyllabusTopic[]>(DEMO_SYLLABUS)
  const [showAddForm, setShowAddForm] = useState(false)
  const [syllabusText, setSyllabusText] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [newTopicName, setNewTopicName] = useState('')
  const [newTopicUnit, setNewTopicUnit] = useState('')

  const totalTopics = topics.reduce((sum, t) => sum + 1 + (t.children?.length || 0), 0)
  const completedTopics = topics.reduce((sum, t) => {
    let count = t.is_completed ? 1 : 0
    count += (t.children?.filter(c => c.is_completed).length || 0)
    return sum + count
  }, 0)
  const totalHours = topics.reduce((sum, t) => sum + t.estimated_hours, 0)
  const weakTopics = topics.filter(t => t.is_weak).length

  const analyzeSyllabus = async () => {
    if (!syllabusText.trim()) return
    setAnalyzing(true)
    try {
      const res = await fetch('/api/ai/analyze-syllabus', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ syllabusText, subject: 'Data Structures & Algorithms' }),
      })
      if (res.ok) {
        const data = await res.json()
        // In a real app, we'd convert the AI response to SyllabusTopic objects
        alert(`✅ AI extracted ${data.result.topics.length} topics! In a full implementation with Supabase, these would be saved to your account.`)
      }
    } catch (err) {
      console.error('Analyze error:', err)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Syllabus</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage your study topics and track completion</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          Add Topic
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Topics', value: totalTopics, color: 'text-violet-600' },
          { label: 'Completed', value: completedTopics, color: 'text-green-600' },
          { label: 'Total Hours', value: `${totalHours}h`, color: 'text-blue-600' },
          { label: 'Weak Topics', value: weakTopics, color: 'text-red-500' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Syllabus tree */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-violet-600" />
                <h2 className="font-bold text-gray-900">Data Structures & Algorithms</h2>
              </div>
              <div className="text-xs text-gray-400">{completedTopics}/{totalTopics} topics</div>
            </div>

            {/* Legend */}
            <div className="px-5 py-2 border-b border-gray-50 flex gap-4">
              {[
                { dot: 'bg-green-500', label: 'Completed' },
                { dot: 'bg-violet-400', label: 'In Progress' },
                { dot: 'bg-red-400', label: 'Weak' },
                { dot: 'bg-gray-300', label: 'Not Started' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-1.5">
                  <div className={`w-2 h-2 rounded-full ${l.dot}`} />
                  <span className="text-xs text-gray-500">{l.label}</span>
                </div>
              ))}
            </div>

            <div className="p-3 space-y-1">
              {topics.map(topic => (
                <TopicRow key={topic.id} topic={topic} />
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Add topic form */}
          {showAddForm && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-bold text-gray-900 mb-4">Add Topic</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Unit/Chapter</label>
                  <input
                    type="text"
                    value={newTopicUnit}
                    onChange={e => setNewTopicUnit(e.target.value)}
                    placeholder="e.g. Advanced Trees"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-violet-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Topic Name</label>
                  <input
                    type="text"
                    value={newTopicName}
                    onChange={e => setNewTopicName(e.target.value)}
                    placeholder="e.g. Segment Trees"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-violet-400 outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (newTopicName) {
                        setTopics(prev => [...prev, {
                          id: Date.now().toString(),
                          exam_id: 'demo', subject_id: 'demo',
                          name: newTopicName,
                          level: 1, priority: 'medium', difficulty: 'medium',
                          estimated_hours: 3, is_completed: false, is_weak: false,
                          completion_percentage: 0, order_index: prev.length,
                          created_at: new Date().toISOString(),
                        }])
                        setNewTopicName('')
                        setNewTopicUnit('')
                        setShowAddForm(false)
                      }
                    }}
                    className="flex-1 bg-violet-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-violet-700 transition-colors"
                  >
                    Add Topic
                  </button>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-2 text-sm text-gray-500 bg-gray-50 rounded-lg hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* AI Syllabus Analyzer */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-4 h-4 text-violet-600" />
              <h3 className="font-bold text-gray-900">AI Syllabus Analyzer</h3>
            </div>
            <p className="text-xs text-gray-500 mb-3">
              Paste your syllabus text or PDF content and let AI extract all topics automatically.
            </p>
            <textarea
              value={syllabusText}
              onChange={e => setSyllabusText(e.target.value)}
              placeholder="Paste your syllabus here... e.g.:
Unit 1: Data Structures
- Arrays and strings
- Linked lists
Unit 2: Algorithms
- Sorting: merge sort, quick sort..."
              rows={6}
              className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:border-violet-400 outline-none resize-none"
            />
            <button
              onClick={analyzeSyllabus}
              disabled={!syllabusText.trim() || analyzing}
              className="w-full mt-3 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {analyzing ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</>
              ) : (
                <><Brain className="w-4 h-4" /> Extract Topics with AI</>
              )}
            </button>
          </div>

          {/* Overview */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-bold text-gray-900 mb-4">Progress Overview</h3>
            <div className="space-y-3">
              {topics.map(topic => (
                <div key={topic.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-700 truncate pr-2">{topic.name}</span>
                    <span className={cn('text-xs font-bold flex-shrink-0', topic.completion_percentage >= 100 ? 'text-green-600' : topic.is_weak ? 'text-red-500' : 'text-gray-500')}>
                      {topic.completion_percentage}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all', topic.completion_percentage >= 100 ? 'bg-green-400' : topic.is_weak ? 'bg-red-400' : 'bg-violet-400')}
                      style={{ width: `${topic.completion_percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
