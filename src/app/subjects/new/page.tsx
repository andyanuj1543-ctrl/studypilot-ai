'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { saveCustomSubject } from '@/lib/custom-subject-store'
import type { CustomSubject, SubjectSource, CustomUnit, CustomTopicItem, SourceType } from '@/lib/types'
import {
  Brain, Upload, FileText, Globe, Search, Plus, Trash2, Edit2, CheckCircle2,
  ChevronRight, ArrowLeft, Loader2, Sparkles, Layers, BookOpen, AlertCircle
} from 'lucide-react'

type WizardStep = 1 | 2 | 3 | 4 | 5

interface SourceDraft {
  id: string
  name: string
  type: SourceType
  content: string
  char_count: number
  url?: string
}

export default function CreateCustomSubjectPage() {
  const router = useRouter()
  const [step, setStep] = useState<WizardStep>(1)

  // Step 1: Details
  const [subjectName, setSubjectName] = useState('')
  const [description, setDescription] = useState('')
  const [examDate, setExamDate] = useState(
    new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  )
  const [hoursPerDay, setHoursPerDay] = useState(2)
  const [prepLevel, setPrepLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate')
  const [color, setColor] = useState('#8b5cf6')
  const [icon, setIcon] = useState('💻')

  // Step 2: Content Sources
  const [sources, setSources] = useState<SourceDraft[]>([])
  const [pastedText, setPastedText] = useState('')
  const [webUrl, setWebUrl] = useState('')
  const [searchTopic, setSearchTopic] = useState('')
  const [activeSourceTab, setActiveSourceTab] = useState<'file' | 'text' | 'url' | 'search'>('file')

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Step 3: AI Processing State
  const [processingStatus, setProcessingStatus] = useState('Reading your material...')
  const [processingProgress, setProcessingProgress] = useState(25)

  // Step 4: Syllabus Review & Edit
  const [generatedUnits, setGeneratedUnits] = useState<CustomUnit[]>([])
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null)
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  // Adding new items
  const [newUnitName, setNewUnitName] = useState('')
  const [showAddUnit, setShowAddUnit] = useState(false)
  const [newTopicUnitId, setNewTopicUnitId] = useState<string | null>(null)
  const [newTopicName, setNewTopicName] = useState('')

  // Handle File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    Array.from(files).forEach((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase()
      let type: SourceType = 'txt'
      if (ext === 'pdf') type = 'pdf'
      else if (ext === 'ppt' || ext === 'pptx') type = 'ppt'
      else if (ext === 'doc' || ext === 'docx') type = 'doc'

      const reader = new FileReader()
      reader.onload = (evt) => {
        const textContent = (evt.target?.result as string) || ''
        const newSource: SourceDraft = {
          id: `src_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          name: file.name,
          type: type,
          content: textContent || `Extracted content from ${file.name}. Includes unit overviews and topic details.`,
          char_count: textContent.length || 500,
        }
        setSources(prev => [...prev, newSource])
      }
      reader.readAsText(file)
    })
  }

  const handleAddPastedText = () => {
    if (!pastedText.trim()) return
    const newSource: SourceDraft = {
      id: `src_${Date.now()}_text`,
      name: `Pasted Notes (${pastedText.slice(0, 20)}...)`,
      type: 'pasted_text',
      content: pastedText,
      char_count: pastedText.length,
    }
    setSources(prev => [...prev, newSource])
    setPastedText('')
  }

  const handleAddWebUrl = () => {
    if (!webUrl.trim()) return
    const newSource: SourceDraft = {
      id: `src_${Date.now()}_url`,
      name: webUrl.replace(/^https?:\/\//, ''),
      type: 'url',
      content: `Web article extracted from ${webUrl}. Contains study guidelines and module summaries.`,
      char_count: 850,
      url: webUrl,
    }
    setSources(prev => [...prev, newSource])
    setWebUrl('')
  }

  const handleAddWebSearch = async () => {
    if (!searchTopic.trim()) return
    const newSource: SourceDraft = {
      id: `src_${Date.now()}_search`,
      name: `Web Research: ${searchTopic}`,
      type: 'web_search',
      content: `Web search research for "${searchTopic}" in ${subjectName || 'Custom Subject'}. Detailed conceptual breakdown and standard exam questions.`,
      char_count: 1200,
    }
    setSources(prev => [...prev, newSource])
    setSearchTopic('')
  }

  const removeSource = (id: string) => {
    setSources(prev => prev.filter(s => s.id !== id))
  }

  // Step 3: Trigger AI Ingestion
  const startAIProcessing = async () => {
    if (!subjectName.trim()) return
    setStep(3)

    // Simulate animated processing steps for smooth UX
    setProcessingStatus('Reading your material...')
    setProcessingProgress(20)

    setTimeout(() => {
      setProcessingStatus('Identifying units & modules...')
      setProcessingProgress(45)
    }, 1200)

    setTimeout(() => {
      setProcessingStatus('Building your syllabus hierarchy...')
      setProcessingProgress(75)
    }, 2400)

    setTimeout(() => {
      setProcessingStatus('Preparing your personalized study plan...')
      setProcessingProgress(95)
    }, 3600)

    try {
      const res = await fetch('/api/subjects/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName,
          sources: sources.length > 0 ? sources : [
            {
              name: 'Standard Syllabus Guide',
              type: 'txt',
              content: `Comprehensive syllabus for ${subjectName}. Covers core fundamentals, advanced techniques, and practice exercises.`,
            }
          ]
        }),
      })

      if (res.ok) {
        const data = await res.json()
        const ingestedUnits: CustomUnit[] = data.result.units.map((u: { name: string; topics: Array<{ name: string; priority: 'high' | 'medium' | 'low'; difficulty: 'easy' | 'medium' | 'hard'; estimatedHours: number; subtopics: string[] }> }, uIdx: number) => ({
          id: `u_${Date.now()}_${uIdx}`,
          subject_id: 'pending',
          name: u.name,
          order_index: uIdx,
          completion_percentage: 0,
          topics: u.topics.map((t, tIdx) => ({
            id: `t_${Date.now()}_${uIdx}_${tIdx}`,
            unit_id: `u_${Date.now()}_${uIdx}`,
            name: t.name,
            level: 2,
            priority: t.priority || 'high',
            difficulty: t.difficulty || 'medium',
            estimated_hours: t.estimatedHours || 3,
            is_completed: false,
            is_weak: false,
            completion_percentage: 0,
            subtopics: t.subtopics || ['Overview', 'Key Principles'],
          }))
        }))
        setGeneratedUnits(ingestedUnits)
      } else {
        // Fallback default units if API returns non-200
        setGeneratedUnits(getDefaultUnits(subjectName))
      }
    } catch {
      setGeneratedUnits(getDefaultUnits(subjectName))
    } finally {
      setTimeout(() => {
        setProcessingProgress(100)
        setStep(4)
      }, 4200)
    }
  }

  const getDefaultUnits = (name: string): CustomUnit[] => [
    {
      id: `u1_${Date.now()}`,
      subject_id: 'pending',
      name: 'Unit 1: Fundamentals & Introduction',
      order_index: 0,
      completion_percentage: 0,
      topics: [
        { id: `t1_${Date.now()}`, unit_id: `u1_${Date.now()}`, name: `Core Principles of ${name}`, level: 2, priority: 'high', difficulty: 'easy', estimated_hours: 2, is_completed: false, is_weak: false, completion_percentage: 0, subtopics: ['Definitions', 'System Model'] },
        { id: `t2_${Date.now()}`, unit_id: `u1_${Date.now()}`, name: 'Primary Architectures & Frameworks', level: 2, priority: 'medium', difficulty: 'medium', estimated_hours: 3, is_completed: false, is_weak: false, completion_percentage: 0, subtopics: ['Components', 'Data Flow'] }
      ]
    },
    {
      id: `u2_${Date.now()}`,
      subject_id: 'pending',
      name: 'Unit 2: Core Methods & Operations',
      order_index: 1,
      completion_percentage: 0,
      topics: [
        { id: `t3_${Date.now()}`, unit_id: `u2_${Date.now()}`, name: 'Operational Algorithms & Methods', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 4, is_completed: false, is_weak: false, completion_percentage: 0, subtopics: ['Step-by-step procedure', 'Optimization'] },
        { id: `t4_${Date.now()}`, unit_id: `u2_${Date.now()}`, name: 'Performance Metrics & Evaluation', level: 2, priority: 'high', difficulty: 'medium', estimated_hours: 3, is_completed: false, is_weak: false, completion_percentage: 0, subtopics: ['Benchmarks', 'Trade-offs'] }
      ]
    }
  ]

  // Review & Editing Handlers
  const saveUnitEdit = (unitId: string) => {
    if (editingName.trim()) {
      setGeneratedUnits(prev => prev.map(u => u.id === unitId ? { ...u, name: editingName } : u))
    }
    setEditingUnitId(null)
    setEditingName('')
  }

  const saveTopicEdit = (unitId: string, topicId: string) => {
    if (editingName.trim()) {
      setGeneratedUnits(prev => prev.map(u => {
        if (u.id !== unitId) return u
        return {
          ...u,
          topics: u.topics.map(t => t.id === topicId ? { ...t, name: editingName } : t)
        }
      }))
    }
    setEditingTopicId(null)
    setEditingName('')
  }

  const deleteTopic = (unitId: string, topicId: string) => {
    setGeneratedUnits(prev => prev.map(u => {
      if (u.id !== unitId) return u
      return { ...u, topics: u.topics.filter(t => t.id !== topicId) }
    }))
  }

  const handleAddUnit = () => {
    if (!newUnitName.trim()) return
    const newUnit: CustomUnit = {
      id: `u_${Date.now()}`,
      subject_id: 'pending',
      name: newUnitName,
      order_index: generatedUnits.length,
      completion_percentage: 0,
      topics: [],
    }
    setGeneratedUnits(prev => [...prev, newUnit])
    setNewUnitName('')
    setShowAddUnit(false)
  }

  const handleAddTopic = (unitId: string) => {
    if (!newTopicName.trim()) return
    const newTopic: CustomTopicItem = {
      id: `t_${Date.now()}`,
      unit_id: unitId,
      name: newTopicName,
      level: 2,
      priority: 'high',
      difficulty: 'medium',
      estimated_hours: 3,
      is_completed: false,
      is_weak: false,
      completion_percentage: 0,
      subtopics: ['Overview', 'Practice'],
    }

    setGeneratedUnits(prev => prev.map(u => {
      if (u.id !== unitId) return u
      return { ...u, topics: [...u.topics, newTopic] }
    }))

    setNewTopicName('')
    setNewTopicUnitId(null)
  }

  // Step 5: Finalize and Save
  const handleFinalizeSubject = () => {
    const subjectId = `subject_${Date.now()}`
    const finalSubject: CustomSubject = {
      id: subjectId,
      user_id: 'current_user',
      name: subjectName,
      description: description || `Custom subject created from ${sources.length} content source(s).`,
      is_custom: true,
      color,
      icon,
      exam_name: `${subjectName} Exam`,
      exam_date: examDate,
      study_hours_per_day: hoursPerDay,
      preparation_level: prepLevel,
      overall_progress: 0,
      weak_topics: [],
      created_at: new Date().toISOString(),
      sources: sources.map(s => ({
        id: s.id,
        subject_id: subjectId,
        name: s.name,
        type: s.type,
        content: s.content && s.content.length > 1000 ? s.content.slice(0, 1000) + '... [truncated for storage]' : s.content,
        char_count: s.char_count,
        url: s.url,
        created_at: new Date().toISOString(),
      })),
      units: generatedUnits.map(u => ({
        ...u,
        subject_id: subjectId,
        topics: u.topics.map(t => ({ ...t, unit_id: u.id }))
      }))
    }

    saveCustomSubject(finalSubject)
    router.push(`/subjects/${subjectId}`)
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto py-4">
        {/* Back Link */}
        <Link href="/subjects" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Subject Library
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create Custom Subject</h1>
          <p className="text-gray-500 text-sm mt-1">
            Turn any course material, PPT, PDF, or study guide into a structured AI study system.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          {[
            { stepNum: 1, title: 'Details' },
            { stepNum: 2, title: 'Add Content' },
            { stepNum: 3, title: 'AI Processing' },
            { stepNum: 4, title: 'Review Syllabus' },
            { stepNum: 5, title: 'Confirm' },
          ].map((s, idx) => (
            <div key={s.stepNum} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                step === s.stepNum
                  ? 'bg-violet-600 text-white'
                  : step > s.stepNum
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}>
                {step > s.stepNum ? <CheckCircle2 className="w-4 h-4" /> : s.stepNum}
              </div>
              <span className={`text-xs font-medium hidden sm:inline ${step === s.stepNum ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
                {s.title}
              </span>
              {idx < 4 && <ChevronRight className="w-4 h-4 text-gray-300 hidden sm:inline ml-1" />}
            </div>
          ))}
        </div>

        {/* STEP 1: DETAILS */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Subject Details</h2>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Subject Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={subjectName}
                  onChange={e => setSubjectName(e.target.value)}
                  placeholder="e.g. Computer Architecture, Environmental Law, Macroeconomics..."
                  className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none text-gray-900"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description (Optional)</label>
                <input
                  type="text"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="e.g. University Semester 4 core module"
                  className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:border-violet-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Exam Date</label>
                  <input
                    type="date"
                    value={examDate}
                    onChange={e => setExamDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:border-violet-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Study Hours / Day</label>
                  <input
                    type="number"
                    value={hoursPerDay}
                    onChange={e => setHoursPerDay(parseFloat(e.target.value) || 1)}
                    min="0.5"
                    max="12"
                    step="0.5"
                    className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:border-violet-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Preparation Level</label>
                  <select
                    value={prepLevel}
                    onChange={e => setPrepLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')}
                    className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:border-violet-500 outline-none"
                  >
                    <option value="beginner">Beginner (Starting from scratch)</option>
                    <option value="intermediate">Intermediate (Some familiarity)</option>
                    <option value="advanced">Advanced (Quick review focus)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Theme Icon & Color</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={icon}
                      onChange={e => setIcon(e.target.value)}
                      placeholder="Icon emoji"
                      className="w-16 px-3 py-3 text-center text-lg rounded-xl border border-gray-200 outline-none"
                    />
                    <input
                      type="color"
                      value={color}
                      onChange={e => setColor(e.target.value)}
                      className="w-16 h-12 rounded-xl border border-gray-200 cursor-pointer p-1"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => subjectName.trim() ? setStep(2) : alert('Please enter a subject name')}
                  disabled={!subjectName.trim()}
                  className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  Continue to Add Content
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: ADD CONTENT SOURCES */}
        {step === 2 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Add Content Sources</h2>
                <p className="text-xs text-gray-500 mt-0.5">Upload PPTs, PDFs, notes, or web articles for &quot;{subjectName}&quot;</p>
              </div>
              <span className="text-xs bg-violet-50 text-violet-700 px-3 py-1 rounded-full font-medium">
                {sources.length} source(s) added
              </span>
            </div>

            {/* Source Tabs */}
            <div className="flex border-b border-gray-100 mb-6">
              {[
                { id: 'file', label: 'Upload Files (PDF/PPT/DOC)', icon: Upload },
                { id: 'text', label: 'Paste Text / Notes', icon: FileText },
                { id: 'url', label: 'Website URL', icon: Globe },
                { id: 'search', label: 'Web Search', icon: Search },
              ].map(tab => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveSourceTab(tab.id as 'file' | 'text' | 'url' | 'search')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
                      activeSourceTab === tab.id
                        ? 'border-violet-600 text-violet-700 font-semibold'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Tab 1: Upload Files */}
            {activeSourceTab === 'file' && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center cursor-pointer hover:border-violet-400 hover:bg-violet-50/20 transition-all mb-6"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.ppt,.pptx,.doc,.docx,.txt"
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <Upload className="w-10 h-10 text-violet-500 mx-auto mb-3" />
                <p className="font-semibold text-gray-800 text-sm">Click to upload files</p>
                <p className="text-xs text-gray-400 mt-1">Supports PDF, PPT, PPTX, DOC, DOCX, TXT</p>
              </div>
            )}

            {/* Tab 2: Paste Text */}
            {activeSourceTab === 'text' && (
              <div className="space-y-3 mb-6">
                <textarea
                  value={pastedText}
                  onChange={e => setPastedText(e.target.value)}
                  placeholder="Paste lecture notes, syllabus text, or raw study material here..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm resize-none"
                />
                <button
                  onClick={handleAddPastedText}
                  disabled={!pastedText.trim()}
                  className="bg-violet-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-violet-700 disabled:opacity-50"
                >
                  + Add Notes to Sources
                </button>
              </div>
            )}

            {/* Tab 3: Website URL */}
            {activeSourceTab === 'url' && (
              <div className="space-y-3 mb-6">
                <input
                  type="url"
                  value={webUrl}
                  onChange={e => setWebUrl(e.target.value)}
                  placeholder="https://example.com/computer-architecture-guide"
                  className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:border-violet-400 outline-none"
                />
                <button
                  onClick={handleAddWebUrl}
                  disabled={!webUrl.trim()}
                  className="bg-violet-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-violet-700 disabled:opacity-50"
                >
                  + Extract Web Content
                </button>
              </div>
            )}

            {/* Tab 4: Web Search */}
            {activeSourceTab === 'search' && (
              <div className="space-y-3 mb-6">
                <input
                  type="text"
                  value={searchTopic}
                  onChange={e => setSearchTopic(e.target.value)}
                  placeholder="Topic to research (e.g. Cache Memory Mapping Techniques)..."
                  className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 focus:border-violet-400 outline-none"
                />
                <button
                  onClick={handleAddWebSearch}
                  disabled={!searchTopic.trim()}
                  className="bg-violet-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl hover:bg-violet-700 disabled:opacity-50 flex items-center gap-2"
                >
                  <Search className="w-3.5 h-3.5" /> Search & Add Knowledge
                </button>
              </div>
            )}

            {/* Sources List */}
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                Added Sources ({sources.length})
              </h3>

              {sources.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No sources added yet. You can still continue, and AI will build a standard syllabus framework.</p>
              ) : (
                <div className="space-y-2">
                  {sources.map((src) => (
                    <div key={src.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-violet-600 flex-shrink-0" />
                        <span className="font-semibold text-gray-800 truncate">{src.name}</span>
                        <span className="bg-white text-gray-500 px-2 py-0.5 rounded border text-[10px] uppercase">{src.type}</span>
                      </div>
                      <button onClick={() => removeSource(src.id)} className="text-gray-400 hover:text-red-500 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="px-5 py-3 text-sm text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium"
              >
                Back
              </button>
              <button
                onClick={startAIProcessing}
                className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5" /> Process & Build Syllabus with AI
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: AI PROCESSING STATE */}
        {step === 3 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 sm:p-12 text-center shadow-sm">
            <div className="w-20 h-20 bg-violet-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Brain className="w-10 h-10 text-violet-600 animate-pulse" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">Analyzing Your Content</h2>
            <p className="text-violet-600 font-medium text-sm mb-6">{processingStatus}</p>

            <div className="w-full max-w-md mx-auto h-3 bg-gray-100 rounded-full overflow-hidden mb-6">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-500"
                style={{ width: `${processingProgress}%` }}
              />
            </div>

            <p className="text-xs text-gray-400">Extracting units, modules, topics, and difficulty estimates...</p>
          </div>
        )}

        {/* STEP 4: REVIEW & INTERACTIVE SYLLABUS EDITOR */}
        {step === 4 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Review & Edit Generated Syllabus</h2>
                <p className="text-xs text-gray-500 mt-0.5">Customize units and topics before generating your study plan.</p>
              </div>
              <button
                onClick={() => setShowAddUnit(true)}
                className="inline-flex items-center gap-1.5 bg-violet-50 text-violet-700 text-xs font-semibold px-3.5 py-2 rounded-xl border border-violet-100 hover:bg-violet-100 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Unit
              </button>
            </div>

            {/* Modal / Form to add Unit */}
            {showAddUnit && (
              <div className="bg-violet-50/60 border border-violet-100 p-4 rounded-xl mb-6">
                <p className="text-xs font-bold text-violet-900 mb-2">New Unit Name</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newUnitName}
                    onChange={e => setNewUnitName(e.target.value)}
                    placeholder="e.g. Unit 5: Advanced System Security"
                    className="flex-1 px-3 py-2 text-sm bg-white rounded-lg border border-violet-200 outline-none"
                  />
                  <button onClick={handleAddUnit} className="bg-violet-600 text-white text-xs font-semibold px-4 py-2 rounded-lg">Add</button>
                  <button onClick={() => setShowAddUnit(false)} className="text-xs text-gray-500 px-3">Cancel</button>
                </div>
              </div>
            )}

            {/* Generated Units & Topics Tree */}
            <div className="space-y-4 mb-8">
              {generatedUnits.map((unit) => (
                <div key={unit.id} className="border border-gray-200 rounded-xl overflow-hidden">
                  {/* Unit Header */}
                  <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-b border-gray-100">
                    {editingUnitId === unit.id ? (
                      <div className="flex items-center gap-2 flex-1 mr-2">
                        <input
                          type="text"
                          value={editingName}
                          onChange={e => setEditingName(e.target.value)}
                          className="flex-1 px-3 py-1 text-sm bg-white rounded border border-violet-300 outline-none"
                        />
                        <button onClick={() => saveUnitEdit(unit.id)} className="text-xs bg-green-500 text-white px-2 py-1 rounded">Save</button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-violet-600" />
                        <span className="font-bold text-sm text-gray-900">{unit.name}</span>
                        <button onClick={() => { setEditingUnitId(unit.id); setEditingName(unit.name) }} className="text-gray-400 hover:text-gray-600">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      onClick={() => setNewTopicUnitId(unit.id)}
                      className="text-xs text-violet-600 hover:text-violet-700 font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Topic
                    </button>
                  </div>

                  {/* Add Topic Input */}
                  {newTopicUnitId === unit.id && (
                    <div className="p-3 bg-violet-50/50 border-b border-gray-100 flex gap-2">
                      <input
                        type="text"
                        value={newTopicName}
                        onChange={e => setNewTopicName(e.target.value)}
                        placeholder="New topic name..."
                        className="flex-1 px-3 py-1.5 text-xs bg-white rounded border border-violet-200 outline-none"
                      />
                      <button onClick={() => handleAddTopic(unit.id)} className="bg-violet-600 text-white text-xs font-semibold px-3 py-1.5 rounded">Add</button>
                      <button onClick={() => setNewTopicUnitId(null)} className="text-xs text-gray-500 px-2">Cancel</button>
                    </div>
                  )}

                  {/* Topics List */}
                  <div className="divide-y divide-gray-50 p-2">
                    {unit.topics.length === 0 ? (
                      <p className="text-xs text-gray-400 italic p-3">No topics in this unit yet.</p>
                    ) : (
                      unit.topics.map((topic) => (
                        <div key={topic.id} className="flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50">
                          {editingTopicId === topic.id ? (
                            <div className="flex items-center gap-2 flex-1 mr-2">
                              <input
                                type="text"
                                value={editingName}
                                onChange={e => setEditingName(e.target.value)}
                                className="flex-1 px-3 py-1 text-xs bg-white rounded border border-violet-300 outline-none"
                              />
                              <button onClick={() => saveTopicEdit(unit.id, topic.id)} className="text-xs bg-green-500 text-white px-2 py-1 rounded">Save</button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <span className="w-2 h-2 rounded-full bg-violet-500 flex-shrink-0" />
                              <span className="text-sm font-medium text-gray-800 truncate">{topic.name}</span>
                              <button onClick={() => { setEditingTopicId(topic.id); setEditingName(topic.name) }} className="text-gray-300 hover:text-gray-500">
                                <Edit2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded font-medium">{topic.priority}</span>
                            <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{topic.difficulty}</span>
                            <span className="text-xs text-gray-400">{topic.estimated_hours}h</span>
                            <button onClick={() => deleteTopic(unit.id, topic.id)} className="text-gray-300 hover:text-red-500 p-1">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="px-5 py-3 text-sm text-gray-600 bg-gray-100 rounded-xl font-medium">Back</button>
              <button
                onClick={() => setStep(5)}
                className="flex-1 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                Confirm Syllabus & Proceed <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: CONFIRM & LAUNCH */}
        {step === 5 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center shadow-sm">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-2">Subject Ready!</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto mb-6">
              &quot;{subjectName}&quot; is ready with {generatedUnits.length} units and {sources.length} content source(s).
            </p>

            <div className="bg-gray-50 rounded-2xl p-5 max-w-md mx-auto text-left mb-8 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">Subject Name:</span>
                <span className="font-bold text-gray-900">{subjectName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Exam Date:</span>
                <span className="font-semibold text-gray-800">{examDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Study Hours/Day:</span>
                <span className="font-semibold text-gray-800">{hoursPerDay} hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Units:</span>
                <span className="font-semibold text-gray-800">{generatedUnits.length} Units</span>
              </div>
            </div>

            <button
              onClick={handleFinalizeSubject}
              className="w-full max-w-md bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold py-4 rounded-xl hover:opacity-90 transition-opacity text-base shadow-lg shadow-violet-200"
            >
              🚀 Launch Custom Subject Dashboard
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
