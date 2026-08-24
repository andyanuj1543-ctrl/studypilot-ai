'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Brain, Send, Loader2, Sparkles, X, Calendar, Clock, BookOpen, ChevronDown, ChevronUp } from 'lucide-react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { cn, formatDate } from '@/lib/utils'
import type { ChatMessage, GeneratedStudyPlan } from '@/lib/types'

const INITIAL_MESSAGE: ChatMessage = {
  id: 'init',
  role: 'assistant',
  content: `👋 Hi! I'm **StudyPilot AI**, your personal study agent.

Tell me about your upcoming exam and I'll create a personalized study plan for you. For example:

> *"My DSA exam is on September 15th. I can study 2 hours per day. I know arrays and linked lists well, but I'm weak in trees and graphs."*

Just describe your situation naturally — I'll handle the planning! 📚`,
  timestamp: new Date().toISOString(),
}

const EXAMPLE_PROMPTS = [
  'My DSA exam is on Sep 15. I study 2 hours/day. Weak in trees and graphs.',
  'Help me prepare for my Machine Learning exam in 30 days. I\'m an intermediate student.',
  'Chemistry exam on Oct 1, 3 hours daily. I need to cover organic and inorganic chemistry.',
]

function MessageContent({ content }: { content: string }) {
  // Simple markdown-like rendering
  const lines = content.split('\n')
  return (
    <div className="prose prose-sm max-w-none">
      {lines.map((line, i) => {
        if (line.startsWith('> ')) {
          return (
            <blockquote key={i} className="border-l-2 border-violet-300 pl-3 my-2 text-gray-600 italic">
              {line.replace('> ', '')}
            </blockquote>
          )
        }
        if (line.startsWith('**') && line.endsWith('**')) {
          return <p key={i} className="font-bold">{line.replace(/\*\*/g, '')}</p>
        }
        // Bold text inline
        const boldFormatted = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        return (
          <p
            key={i}
            className="mb-1 last:mb-0"
            dangerouslySetInnerHTML={{ __html: boldFormatted }}
          />
        )
      })}
    </div>
  )
}

function StudyPlanPreview({ plan }: { plan: GeneratedStudyPlan }) {
  const [expanded, setExpanded] = useState(false)
  const visibleDays = expanded ? plan.dailyPlan : plan.dailyPlan.slice(0, 5)

  return (
    <div className="mt-4 bg-white rounded-2xl border border-violet-100 overflow-hidden">
      <div className="bg-gradient-to-r from-violet-50 to-purple-50 px-4 py-3 border-b border-violet-100">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-600" />
          <p className="font-semibold text-violet-900">Your Personalized Study Plan</p>
        </div>
        <p className="text-xs text-violet-600 mt-0.5">{plan.overview}</p>
      </div>

      {/* Topics summary */}
      <div className="px-4 py-3 border-b border-gray-50">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Topic Priority</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {plan.topics.slice(0, 6).map((topic, i) => (
            <div key={i} className="p-2 bg-gray-50 rounded-lg">
              <p className="text-xs font-medium text-gray-900 truncate">{topic.name}</p>
              <div className="flex items-center gap-1 mt-1">
                <span className={cn(
                  'text-xs px-1.5 py-0.5 rounded',
                  topic.priority === 'high' ? 'bg-red-50 text-red-600' :
                  topic.priority === 'medium' ? 'bg-yellow-50 text-yellow-600' :
                  'bg-green-50 text-green-600'
                )}>
                  {topic.priority}
                </span>
                <span className="text-xs text-gray-400">{topic.estimatedHours}h</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily plan */}
      <div className="divide-y divide-gray-50">
        {visibleDays.map((day, i) => (
          <div key={i} className="px-4 py-3 flex items-start gap-3">
            <div className="w-12 text-center flex-shrink-0">
              <p className="text-xs font-bold text-gray-900">{formatDate(day.date, 'EEE')}</p>
              <p className="text-xs text-gray-400">{formatDate(day.date, 'MMM d')}</p>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{day.topicName}</p>
              {day.notes && <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{day.notes}</p>}
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className={cn(
                'text-xs px-2 py-0.5 rounded-full',
                day.taskType === 'learn' ? 'bg-blue-50 text-blue-700' :
                day.taskType === 'practice' ? 'bg-purple-50 text-purple-700' :
                day.taskType === 'revision' ? 'bg-orange-50 text-orange-700' :
                'bg-red-50 text-red-700'
              )}>
                {day.taskType}
              </span>
              <span className="text-xs text-gray-400">{day.estimatedHours}h</span>
            </div>
          </div>
        ))}
      </div>

      {plan.dailyPlan.length > 5 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center gap-1 py-3 text-sm text-violet-600 font-medium hover:bg-violet-50 transition-colors border-t border-gray-50"
        >
          {expanded ? (
            <><ChevronUp className="w-4 h-4" /> Show less</>
          ) : (
            <><ChevronDown className="w-4 h-4" /> View all {plan.dailyPlan.length} days</>
          )}
        </button>
      )}

      {/* Recommendations */}
      {plan.recommendations?.length > 0 && (
        <div className="px-4 py-3 bg-amber-50 border-t border-amber-100">
          <p className="text-xs font-semibold text-amber-700 mb-1">📌 AI Tips</p>
          <ul className="space-y-1">
            {plan.recommendations.slice(0, 3).map((rec, i) => (
              <li key={i} className="text-xs text-amber-700">• {rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function AgentContent() {
  const searchParams = useSearchParams()
  const actionParam = searchParams.get('action')

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [generatingPlan, setGeneratingPlan] = useState(false)
  const [studyPlan, setStudyPlan] = useState<GeneratedStudyPlan | null>(null)
  const [planContext, setPlanContext] = useState<Record<string, unknown> | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Auto-trigger "what to study now" if that action is requested
  useEffect(() => {
    if (actionParam === 'what-now') {
      sendMessage('What should I study right now?')
    }
  }, [actionParam])

  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim()
    if (!messageText || loading) return

    setInput('')
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString(),
    }

    const loadingMessageId = `loading_${Date.now()}`
    const loadingMessage: ChatMessage = {
      id: loadingMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      isLoading: true,
    }

    setMessages(prev => [...prev, userMessage, loadingMessage])
    setLoading(true)

    try {
      const conversationHistory = messages
        .filter(m => !m.isLoading && m.id !== 'init')
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content }))

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          conversationHistory,
          examContext: planContext,
        }),
      })

      const data = await res.json()

      setMessages(prev => [
        ...prev.filter(m => m.id !== loadingMessageId),
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.error ? `❌ ${data.error}` : data.response,
          timestamp: new Date().toISOString(),
        },
      ])

      if (data.shouldSuggestPlan) {
        // Show option to generate full plan
        setMessages(prev => [...prev, {
          id: 'suggest-plan',
          role: 'assistant',
          content: '✨ I have enough information to create your full study plan. Click "Generate Study Plan" to get started!',
          timestamp: new Date().toISOString(),
        }])
      }
    } catch {
      setMessages(prev => [
        ...prev.filter(m => m.id !== loadingMessageId),
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: '❌ Failed to connect. Please check your connection and try again.',
          timestamp: new Date().toISOString(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const generateFullPlan = async () => {
    setGeneratingPlan(true)

    // Extract study info from conversation
    const conversationText = messages.map(m => m.content).join(' ')
    
    // Try to extract key parameters
    const hoursMatch = conversationText.match(/(\d+)\s*hours?/i)
    const levelMatch = conversationText.match(/beginner|intermediate|advanced/i)

    const planInput = {
      subject: 'Data Structures & Algorithms', // Will be improved with better extraction
      examDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      studyHoursPerDay: hoursMatch ? parseInt(hoursMatch[1]) : 2,
      preparationLevel: (levelMatch?.[0].toLowerCase() || 'intermediate') as 'beginner' | 'intermediate' | 'advanced',
      syllabus: 'Arrays, Linked Lists, Trees, Graphs, Dynamic Programming, Sorting, Searching',
      weakTopics: ['Binary Trees', 'Graphs'],
      strongTopics: ['Arrays', 'Linked Lists'],
    }

    try {
      const res = await fetch('/api/ai/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planInput),
      })

      if (res.ok) {
        const data = await res.json()
        setStudyPlan(data.plan)
        setMessages(prev => [...prev, {
          id: 'plan-ready',
          role: 'assistant',
          content: `🎉 **Your study plan is ready!** I've created a ${data.plan.totalDays}-day plan covering all your topics. Scroll down to see the full plan.

Your weakest topics (Binary Trees, Graphs) are scheduled early so you have maximum time to practice them. The last few days are reserved for revision and mock tests.`,
          timestamp: new Date().toISOString(),
        }])
      }
    } catch (err) {
      console.error('Plan generation error:', err)
    } finally {
      setGeneratingPlan(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">AI Study Agent</h1>
        <p className="text-gray-500 text-sm mt-0.5">Tell me about your exam — I&apos;ll create your personalized study plan</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-12rem)]">
        {/* Chat */}
        <div className="flex-1 flex flex-col bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Brain className="w-4 h-4 text-white" />
                  </div>
                )}

                <div className={cn(
                  'max-w-[85%] rounded-2xl px-4 py-3',
                  message.role === 'user'
                    ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-tr-sm'
                    : 'bg-gray-50 text-gray-900 rounded-tl-sm'
                )}>
                  {message.isLoading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-violet-500" />
                      <span className="text-sm text-gray-400">Thinking...</span>
                    </div>
                  ) : (
                    <div className={cn('text-sm', message.role === 'user' ? 'text-white' : '')}>
                      {message.role === 'assistant' ? (
                        <MessageContent content={message.content} />
                      ) : (
                        <p>{message.content}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Study plan preview */}
            {studyPlan && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1">
                  <StudyPlanPreview plan={studyPlan} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Generate plan button */}
          {messages.some(m => m.id === 'suggest-plan') && !studyPlan && (
            <div className="px-4 py-2 border-t border-gray-50">
              <button
                onClick={generateFullPlan}
                disabled={generatingPlan}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-medium py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-70"
              >
                {generatingPlan ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Generating your study plan...</>
                ) : (
                  <><Sparkles className="w-4 h-4" /> Generate My Study Plan</>
                )}
              </button>
            </div>
          )}

          {/* Input */}
          <div className="border-t border-gray-100 p-4">
            <div className="flex gap-3">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Tell me about your exam..."
                rows={1}
                className="flex-1 resize-none px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-100 outline-none text-sm text-gray-900 placeholder-gray-400 max-h-32"
                style={{ minHeight: '48px' }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="w-12 h-12 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-opacity flex-shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">Press Enter to send · Shift+Enter for new line</p>
          </div>
        </div>

        {/* Sidebar: examples & quick setup */}
        <div className="lg:w-72 space-y-4">
          {/* Quick Setup Form */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600" />
              Quick Setup
            </h3>
            <QuickSetupForm onSubmit={(context) => {
              setPlanContext(context)
              const message = `I need to prepare for my ${context.subject} exam on ${context.examDate}. I can study ${context.hoursPerDay} hours per day. My level is ${context.level}.${context.weakTopics ? ` I'm weak in: ${context.weakTopics}.` : ''}`
              sendMessage(message)
            }} />
          </div>

          {/* Example prompts */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm">Example prompts</h3>
            <div className="space-y-2">
              {EXAMPLE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left text-xs text-gray-600 p-3 rounded-xl bg-gray-50 hover:bg-violet-50 hover:text-violet-700 transition-colors leading-relaxed"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function QuickSetupForm({ onSubmit }: { onSubmit: (data: Record<string, string>) => void }) {
  const [subject, setSubject] = useState('')
  const [examDate, setExamDate] = useState('')
  const [hoursPerDay, setHoursPerDay] = useState('2')
  const [level, setLevel] = useState('intermediate')
  const [weakTopics, setWeakTopics] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ subject, examDate, hoursPerDay, level, weakTopics })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Subject</label>
        <input
          type="text"
          value={subject}
          onChange={e => setSubject(e.target.value)}
          placeholder="e.g. DSA, Physics..."
          required
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-violet-400 outline-none"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Exam Date</label>
        <input
          type="date"
          value={examDate}
          onChange={e => setExamDate(e.target.value)}
          required
          min={new Date().toISOString().split('T')[0]}
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-violet-400 outline-none"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Hours/day</label>
        <input
          type="number"
          value={hoursPerDay}
          onChange={e => setHoursPerDay(e.target.value)}
          min="0.5"
          max="12"
          step="0.5"
          required
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-violet-400 outline-none"
        />
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Level</label>
        <select
          value={level}
          onChange={e => setLevel(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-violet-400 outline-none"
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>
      <div>
        <label className="text-xs font-medium text-gray-600 mb-1 block">Weak Topics (optional)</label>
        <input
          type="text"
          value={weakTopics}
          onChange={e => setWeakTopics(e.target.value)}
          placeholder="Trees, Graphs, DP..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:border-violet-400 outline-none"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-medium py-2.5 rounded-lg hover:opacity-90 transition-opacity"
      >
        Start Conversation
      </button>
    </form>
  )
}

export default function AgentPage() {
  return (
    <Suspense fallback={<DashboardLayout><div className="flex items-center justify-center h-64"><Loader2 className="w-6 h-6 animate-spin text-violet-600" /></div></DashboardLayout>}>
      <AgentContent />
    </Suspense>
  )
}
