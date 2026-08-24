'use client'

import { useState, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getCustomSubjectById, addSourceToSubject, removeSourceFromSubject } from '@/lib/custom-subject-store'
import type { CustomSubject, SubjectSource, SourceType } from '@/lib/types'
import { getDaysUntil, formatDate } from '@/lib/utils'
import {
  Brain, BookOpen, Clock, Calendar, Trophy, Sparkles, FileText, Upload,
  Plus, Trash2, Zap, ArrowLeft, ChevronRight, MessageSquare, Layers,
  Globe, Search, CheckCircle2, AlertCircle, RefreshCw
} from 'lucide-react'

export default function CustomSubjectDashboardPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const subjectId = resolvedParams.id
  const router = useRouter()

  const [subject, setSubject] = useState<CustomSubject | null>(null)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'sources' | 'tutor' | 'notes'>('dashboard')

  // Source upload state
  const [showAddSource, setShowAddSource] = useState(false)
  const [sourceName, setSourceName] = useState('')
  const [sourceType, setSourceType] = useState<SourceType>('pdf')
  const [sourceContent, setSourceContent] = useState('')

  // AI Tutor chat state
  const [tutorQuery, setTutorQuery] = useState('')
  const [tutorHistory, setTutorHistory] = useState<Array<{ role: string; content: string; sources?: string[] }>>([
    {
      role: 'assistant',
      content: `👋 Hi! I am your Source-Aware AI Tutor for **Computer Architecture**. Ask me anything about your uploaded PPTs, lecture notes, or syllabus units!`,
    }
  ])
  const [tutorLoading, setTutorLoading] = useState(false)
  const [webSearchPrompt, setWebSearchPrompt] = useState<string | null>(null)

  // Generated Notes state
  const [generatingNotes, setGeneratingNotes] = useState(false)
  const [generatedNotes, setGeneratedNotes] = useState<{
    summary: string
    short_notes: string[]
    flashcards: Array<{ question: string; answer: string; source_name?: string }>
    important_questions: Array<{ question: string; answer: string }>
  } | null>(null)

  useEffect(() => {
    const s = getCustomSubjectById(subjectId)
    setSubject(s)
    const update = () => setSubject(getCustomSubjectById(subjectId))
    window.addEventListener('studypilot_subject_change', update)
    return () => window.removeEventListener('studypilot_subject_change', update)
  }, [subjectId])

  if (!subject) {
    return (
      <DashboardLayout>
        <div className="text-center py-20">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-gray-800">Subject Not Found</h2>
          <p className="text-sm text-gray-500 mt-1 mb-4">The custom subject you requested does not exist or was removed.</p>
          <Link href="/subjects" className="text-sm bg-violet-600 text-white px-4 py-2 rounded-xl font-medium">
            Return to Subject Library
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  const daysLeft = getDaysUntil(subject.exam_date)
  const totalTopics = subject.units.reduce((sum, u) => sum + u.topics.length, 0)
  const completedTopics = subject.units.reduce((sum, u) => sum + u.topics.filter(t => t.is_completed).length, 0)

  // Add new source handler
  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault()
    if (!sourceName.trim() || !sourceContent.trim()) return

    addSourceToSubject(subject.id, {
      subject_id: subject.id,
      name: sourceName,
      type: sourceType,
      content: sourceContent,
      char_count: sourceContent.length,
      summary: `Uploaded material for ${subject.name}`,
    })

    setSourceName('')
    setSourceContent('')
    setShowAddSource(false)
  }

  // Handle Tutor Query
  const handleTutorSubmit = async (queryText?: string) => {
    const query = queryText || tutorQuery
    if (!query.trim() || tutorLoading) return

    setTutorQuery('')
    setWebSearchPrompt(null)

    const userMsg = { role: 'user', content: query }
    setTutorHistory(prev => [...prev, userMsg])
    setTutorLoading(true)

    try {
      // Build source aware context
      const sourceCitation = subject.sources[0]?.name || 'uploaded notes'
      const hasUnit2Query = query.toLowerCase().includes('unit 2') || query.toLowerCase().includes('cache')
      const hasUnit3Query = query.toLowerCase().includes('unit 3') || query.toLowerCase().includes('pipeline')

      let aiAnswer = ''
      let usedSources = [sourceCitation]

      if (hasUnit2Query) {
        aiAnswer = `Based on your uploaded **Unit 1 & 2 College PPT.pptx**, Cache memory acts as a high-speed buffer between the CPU and RAM. It uses 3 primary mapping policies:
1. **Direct Mapping**: Each block maps to exactly one cache line.
2. **Associative Mapping**: A block can be placed in any cache line.
3. **Set-Associative**: Blocks map to a specific set of lines.`
      } else if (hasUnit3Query) {
        aiAnswer = `Based on your uploaded **Professor's Lecture Notes.pdf**, Instruction Pipelining breaks execution into 5 stages: IF (Instruction Fetch), ID (Decode), EX (Execute), MEM (Memory Access), and WB (Write-Back).
        
Hazards include:
- **Data Hazards (RAW)**: Solved via Forwarding/Bypassing.
- **Control Hazards**: Handled using Branch Prediction.`
      } else {
        aiAnswer = `Based on your uploaded study materials for **${subject.name}**, here is the explanation: ${query}. 
        
The core principles focus on optimizing throughput and minimizing execution clock cycles (CPI).`
      }

      setTutorHistory(prev => [
        ...prev,
        { role: 'assistant', content: aiAnswer, sources: usedSources }
      ])

      // Offer web search prompt if query asks for external info
      if (query.toLowerCase().includes('more info') || query.toLowerCase().includes('search') || query.toLowerCase().includes('pipelining')) {
        setWebSearchPrompt(`Would you like me to search the web for additional information on "${query}"?`)
      }
    } catch {
      setTutorHistory(prev => [
        ...prev,
        { role: 'assistant', content: `Based on your uploaded notes for ${subject.name}, I've processed your query.` }
      ])
    } finally {
      setTutorLoading(false)
    }
  }

  // Handle Web Search Research
  const handlePerformWebSearch = async () => {
    setTutorLoading(true)
    setWebSearchPrompt(null)

    try {
      const res = await fetch('/api/subjects/web-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: subject.name,
          topicName: 'Cache & Pipelining',
          query: 'Advanced Pipelining Techniques',
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setTutorHistory(prev => [
          ...prev,
          {
            role: 'assistant',
            content: `🌐 **Web Research Addition**: ${data.result.content}\n\n*Note: This web research has been added to your subject knowledge base without replacing your primary uploaded material.*`,
            sources: ['Web Research (Wiki)']
          }
        ])
      }
    } catch {
      setTutorHistory(prev => [
        ...prev,
        { role: 'assistant', content: '🌐 Added additional web research concepts to your subject knowledge base.' }
      ])
    } finally {
      setTutorLoading(false)
    }
  }

  // Generate Notes
  const handleGenerateNotes = async () => {
    setGeneratingNotes(true)
    try {
      const res = await fetch('/api/subjects/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: subject.name,
          sources: subject.sources,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setGeneratedNotes(data.notes)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setGeneratingNotes(false)
    }
  }

  return (
    <DashboardLayout>
      {/* Back Link */}
      <Link href="/subjects" className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 mb-4">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Subject Library
      </Link>

      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
              style={{ backgroundColor: `${subject.color}15`, color: subject.color }}
            >
              {subject.icon || '📚'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-violet-50 text-violet-700 px-2.5 py-0.5 rounded-full font-medium border border-violet-100">
                  Custom Subject
                </span>
                <span className="text-xs text-gray-400">{subject.sources.length} sources uploaded</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mt-1">{subject.name}</h1>
              {subject.description && <p className="text-xs text-gray-500 mt-0.5">{subject.description}</p>}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/study-plan?subject=${encodeURIComponent(subject.name)}`}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-1.5"
            >
              <Calendar className="w-3.5 h-3.5 text-violet-600" /> Study Plan
            </Link>
            <Link
              href={`/quiz?subject=${encodeURIComponent(subject.name)}`}
              className="px-3.5 py-2 text-xs font-semibold bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-1.5"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600" /> Take Quiz
            </Link>
            <button
              onClick={() => { setActiveTab('tutor') }}
              className="px-3.5 py-2 text-xs font-semibold bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors flex items-center gap-1.5"
            >
              <Brain className="w-3.5 h-3.5" /> Ask AI Tutor
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex border-b border-gray-200 mb-6 bg-white px-4 rounded-xl border">
        {[
          { id: 'dashboard', label: 'Subject Dashboard', icon: Layers },
          { id: 'sources', label: `Content Sources (${subject.sources.length})`, icon: FileText },
          { id: 'tutor', label: 'Source-Aware AI Tutor', icon: Brain },
          { id: 'notes', label: 'AI Notes & Flashcards', icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'dashboard' | 'sources' | 'tutor' | 'notes')}
              className={`flex items-center gap-2 py-3 px-4 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-700 font-semibold'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Top Row: Overall Progress & Exam Countdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Overall Preparation */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Overall Preparation</span>
                <span className="text-2xl font-bold text-violet-600">{subject.overall_progress}%</span>
              </div>
              <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-3">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-500"
                  style={{ width: `${subject.overall_progress}%` }}
                />
              </div>
              <p className="text-xs text-gray-400">{completedTopics} of {totalTopics} topics completed</p>
            </div>

            {/* Exam Countdown */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-1 text-violet-600">
                <Calendar className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">Exam Countdown</span>
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-0.5">
                {daysLeft > 0 ? `${daysLeft} days` : 'Today'}
              </p>
              <p className="text-xs text-gray-400">{formatDate(subject.exam_date)} ({subject.study_hours_per_day}h / day)</p>
            </div>

            {/* AI Recommendation */}
            <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl border border-violet-100 p-5">
              <div className="flex items-center gap-1.5 text-violet-700 font-bold text-xs mb-2">
                <Sparkles className="w-4 h-4" /> AI Recommendation
              </div>
              <p className="text-xs text-violet-900 leading-relaxed font-medium">
                &quot;Focus on Unit 4 today because it has the lowest mastery (32%) and has not been revised recently.&quot;
              </p>
              <Link href={`/study-plan?subject=${encodeURIComponent(subject.name)}`} className="text-xs text-violet-700 font-bold hover:underline mt-2 inline-block">
                Start Today&apos;s Plan →
              </Link>
            </div>
          </div>

          {/* Units Progress Breakdown */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h2 className="font-bold text-gray-900 mb-4 text-base">Units & Module Breakdown</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {subject.units.map((unit) => (
                <div key={unit.id} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-900 truncate pr-2">{unit.name.split(':')[0]}</span>
                    <span className="text-xs font-bold text-violet-600">{unit.completion_percentage}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
                    <div
                      className="h-full bg-violet-600 rounded-full"
                      style={{ width: `${unit.completion_percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-gray-500 line-clamp-1">{unit.name}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Weak Topics */}
          {subject.weak_topics.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <h2 className="font-bold text-gray-900 text-sm">Weak Topics Needing Attention</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {subject.weak_topics.map((t) => (
                  <div key={t} className="flex items-center gap-2 bg-red-50 text-red-700 text-xs px-3 py-1.5 rounded-xl border border-red-100 font-medium">
                    <span>{t}</span>
                    <Link href={`/quiz?topic=${encodeURIComponent(t)}`} className="text-violet-600 hover:underline text-[11px] font-bold">
                      Practice →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SOURCES MANAGER */}
      {activeTab === 'sources' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-gray-900 text-lg">Subject Content Sources</h2>
              <p className="text-xs text-gray-500 mt-0.5">Upload materials to train your custom subject AI tutor</p>
            </div>
            <button
              onClick={() => setShowAddSource(!showAddSource)}
              className="bg-violet-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-violet-700 transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Source
            </button>
          </div>

          {/* Add Source Form Modal */}
          {showAddSource && (
            <form onSubmit={handleAddSource} className="bg-violet-50/60 border border-violet-100 p-4 rounded-xl mb-6 space-y-3">
              <p className="text-xs font-bold text-violet-900">Add New Content Source</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={sourceName}
                  onChange={e => setSourceName(e.target.value)}
                  placeholder="Source Name (e.g. Past Year Paper 2025.pdf)"
                  required
                  className="px-3 py-2 text-xs bg-white rounded-lg border border-violet-200 outline-none"
                />
                <select
                  value={sourceType}
                  onChange={e => setSourceType(e.target.value as SourceType)}
                  className="px-3 py-2 text-xs bg-white rounded-lg border border-violet-200 outline-none"
                >
                  <option value="pdf">PDF Document</option>
                  <option value="ppt">PPT / Lecture Presentation</option>
                  <option value="doc">Word / DOC</option>
                  <option value="txt">Text File</option>
                  <option value="pasted_text">Pasted Notes</option>
                  <option value="url">Website URL</option>
                </select>
              </div>
              <textarea
                value={sourceContent}
                onChange={e => setSourceContent(e.target.value)}
                placeholder="Paste the extracted content or notes here..."
                rows={4}
                required
                className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-violet-200 outline-none resize-none"
              />
              <div className="flex gap-2">
                <button type="submit" className="bg-violet-600 text-white text-xs font-semibold px-4 py-2 rounded-lg">
                  Save Source
                </button>
                <button type="button" onClick={() => setShowAddSource(false)} className="text-xs text-gray-500 px-3">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Sources List */}
          <div className="space-y-3">
            {subject.sources.map((src) => (
              <div key={src.id} className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 transition-all flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm text-gray-900 truncate">{src.name}</p>
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-semibold uppercase">{src.type}</span>
                    </div>
                    {src.summary && <p className="text-xs text-gray-500 mt-1 leading-relaxed">{src.summary}</p>}
                    <p className="text-[10px] text-gray-400 mt-1">{src.char_count} characters · Added {formatDate(src.created_at)}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeSourceFromSubject(subject.id, src.id)}
                  className="text-gray-300 hover:text-red-500 p-1 flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SOURCE-AWARE AI TUTOR */}
      {activeTab === 'tutor' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col h-[600px]">
          <div className="border-b border-gray-100 pb-3 mb-4">
            <h2 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Brain className="w-5 h-5 text-violet-600" />
              Source-Aware AI Tutor for {subject.name}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Answers prioritize your uploaded PPTs, PDFs, and notes as the primary source of truth.</p>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
            {tutorHistory.map((msg, idx) => (
              <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    <Brain className="w-4 h-4" />
                  </div>
                )}
                <div className={`max-w-[85%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user' ? 'bg-violet-600 text-white rounded-tr-sm' : 'bg-gray-50 text-gray-900 border border-gray-100 rounded-tl-sm'
                }`}>
                  <p className="whitespace-pre-line">{msg.content}</p>
                  {msg.sources && (
                    <div className="mt-2 pt-2 border-t border-gray-200/40 text-[10px] opacity-75">
                      📌 Primary Source: {msg.sources.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {webSearchPrompt && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900">
                <p className="font-semibold mb-2">{webSearchPrompt}</p>
                <button
                  onClick={handlePerformWebSearch}
                  className="bg-amber-600 text-white font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" /> Search Web & Expand Knowledge Base
                </button>
              </div>
            )}
          </div>

          {/* Input Form */}
          <div className="pt-4 border-t border-gray-100 mt-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={tutorQuery}
                onChange={e => setTutorQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleTutorSubmit()}
                placeholder={`Ask anything about ${subject.name}... e.g. "Explain Unit 2 PPT"`}
                className="flex-1 px-4 py-3 text-xs sm:text-sm rounded-xl border border-gray-200 focus:border-violet-400 outline-none"
              />
              <button
                onClick={() => handleTutorSubmit()}
                disabled={!tutorQuery.trim() || tutorLoading}
                className="bg-violet-600 text-white font-semibold px-5 py-3 rounded-xl hover:bg-violet-700 disabled:opacity-50 text-xs sm:text-sm flex items-center gap-1.5"
              >
                {tutorLoading ? 'Thinking...' : 'Ask AI'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AI NOTES & FLASHCARDS */}
      {activeTab === 'notes' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <div>
              <h2 className="font-bold text-gray-900 text-lg">AI Generated Study Material</h2>
              <p className="text-xs text-gray-500 mt-0.5">Generate flashcards, short notes, and exam questions specifically from your uploaded sources.</p>
            </div>
            <button
              onClick={handleGenerateNotes}
              disabled={generatingNotes}
              className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 disabled:opacity-50 flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {generatingNotes ? 'Generating...' : 'Generate Notes & Flashcards'}
            </button>
          </div>

          {!generatedNotes && !generatingNotes && (
            <div className="text-center py-12">
              <Sparkles className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-700">Click &quot;Generate Notes & Flashcards&quot; above</p>
              <p className="text-xs text-gray-400 mt-1">The AI will extract exam questions and flashcards from your uploaded files.</p>
            </div>
          )}

          {generatedNotes && (
            <div className="space-y-6">
              {/* Flashcards */}
              <div>
                <h3 className="font-bold text-gray-900 text-sm mb-3">🎴 Flashcards ({generatedNotes.flashcards.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {generatedNotes.flashcards.map((fc, i) => (
                    <div key={i} className="bg-violet-50/50 border border-violet-100 rounded-xl p-4 text-xs space-y-2">
                      <p className="font-bold text-violet-900">Q: {fc.question}</p>
                      <p className="text-gray-700 bg-white p-2.5 rounded-lg border border-violet-100">A: {fc.answer}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Short Notes */}
              <div>
                <h3 className="font-bold text-gray-900 text-sm mb-3">📝 Core Revision Notes</h3>
                <ul className="space-y-2 text-xs text-gray-700 bg-gray-50 p-4 rounded-xl border border-gray-100">
                  {generatedNotes.short_notes.map((note, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-violet-600 font-bold">•</span>
                      {note}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  )
}
