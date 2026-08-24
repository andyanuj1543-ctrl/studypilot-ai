'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getStoredNotes, saveStoredNotes, createNewNoteDoc, updateNoteDoc, deleteNoteDoc } from '@/lib/notes-store'
import { getCustomSubjects } from '@/lib/custom-subject-store'
import { addStudentXP } from '@/lib/gamification-store'
import type { NoteDocument, CustomSubject } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  FileText, Sparkles, Plus, Search, Trash2, Edit3, Save, RotateCcw,
  Zap, BookOpen, Layers, CheckCircle2, AlertCircle, Loader2, ArrowRight, Brain
} from 'lucide-react'

type WorkspaceTab = 'summary' | 'key_points' | 'definitions' | 'formulas' | 'flashcards' | 'questions'

export default function NotesPage() {
  const router = useRouter()
  const [notes, setNotes] = useState<NoteDocument[]>([])
  const [subjects, setSubjects] = useState<CustomSubject[]>([])
  const [selectedNoteId, setSelectedNoteId] = useState<string>('')
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('summary')
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingMsg, setProcessingMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [workspaceError, setWorkspaceError] = useState('')

  // New Note Modal / Input
  const [isCreating, setIsCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newSubjectId, setNewSubjectId] = useState('')
  const [newRawText, setNewRawText] = useState('')

  // Edit Mode
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editedTitle, setEditedTitle] = useState('')

  useEffect(() => {
    const list = getStoredNotes()
    setNotes(list)
    if (list.length > 0) setSelectedNoteId(list[0].id)
    const subs = getCustomSubjects()
    setSubjects(subs)

    const handleNotesChange = () => {
      const updated = getStoredNotes()
      setNotes(updated)
    }
    window.addEventListener('studypilot_notes_change', handleNotesChange)
    return () => window.removeEventListener('studypilot_notes_change', handleNotesChange)
  }, [])

  const filteredNotes = notes.filter(n => {
    const matchesSubject = selectedSubjectId === 'all' || n.subject_id === selectedSubjectId
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.summary.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSubject && matchesSearch
  })

  const currentNote = notes.find(n => n.id === selectedNoteId) || filteredNotes[0] || notes[0]

  const handleCreateNote = async () => {
    if (!newTitle.trim() || !newRawText.trim()) {
      setErrorMsg('Please provide a title and study material text.')
      return
    }

    setIsProcessing(true)
    setProcessingMsg('Analyzing study material & extracting structured notes...')
    setErrorMsg('')

    try {
      const res = await fetch('/api/subjects/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectName: newTitle,
          sources: [{ name: newTitle, content: newRawText }]
        })
      })

      if (!res.ok) throw new Error('AI Notes generation failed.')
      const data = await res.json()
      const generated = data.notes

      const subObj = subjects.find(s => s.id === newSubjectId)

      const newDoc = createNewNoteDoc({
        subject_id: newSubjectId || 'custom',
        subject_name: subObj?.name || 'General Notes',
        title: newTitle,
        status: 'READY',
        raw_text: newRawText,
        summary: generated.summary || 'Summary generated from uploaded notes.',
        key_points: generated.short_notes || ['Core concept definitions', 'Key rules and operational steps'],
        definitions: (generated.short_notes || []).slice(0, 3).map((sn: string, i: number) => ({
          term: `Key Concept ${i + 1}`,
          definition: sn,
        })),
        formulas: [
          { name: 'Core Efficiency Ratio', formula: 'E = Output / Input', description: 'Standard ratio calculation from study notes.' }
        ],
        flashcards: generated.flashcards || [],
        questions: generated.important_questions || [],
        revision_notes: generated.revision_bullet_points || [],
      })

      addStudentXP(20, 'Created structured AI Study Notes')
      setNotes(getStoredNotes())
      setSelectedNoteId(newDoc.id)
      setIsCreating(false)
      setNewTitle('')
      setNewRawText('')
    } catch (err) {
      console.error('Note creation error:', err)
      setErrorMsg('Failed to process study notes. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleTransformNote = async (transformType: string) => {
    if (!currentNote) return
    setIsProcessing(true)
    setProcessingMsg(`AI transforming notes (${transformType})...`)

    try {
      const promptText = `Transform the following study summary using instruction "${transformType}":\n\n${currentNote.summary}`
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: promptText })
      })

      if (res.ok) {
        const data = await res.json()
        const newSummary = data.response || currentNote.summary
        updateNoteDoc(currentNote.id, { summary: newSummary })
        setNotes(getStoredNotes())
        addStudentXP(10, 'Transformed AI Notes')
      } else {
        setWorkspaceError('Failed to transform AI notes. Please check your network or API key configuration.')
      }
    } catch (err) {
      console.error('Transform error:', err)
      setWorkspaceError('Failed to transform AI notes. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDeleteNote = (id: string) => {
    if (confirm('Are you sure you want to delete this note document?')) {
      deleteNoteDoc(id)
      const updated = getStoredNotes()
      setNotes(updated)
      if (updated.length > 0) setSelectedNoteId(updated[0].id)
    }
  }

  const handleSaveTitle = () => {
    if (currentNote && editedTitle.trim()) {
      updateNoteDoc(currentNote.id, { title: editedTitle })
      setNotes(getStoredNotes())
      setIsEditingTitle(false)
    }
  }

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-violet-600" />
            Notes Workspace
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Interactive AI Summarizer, Definitions, Formulas, Flashcards & Practice Questions
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 transition-all shadow-md shadow-violet-200 text-sm"
        >
          <Plus className="w-4 h-4" />
          Create / Import Notes
        </button>
      </div>

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Notes Directory */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <div className="space-y-3">
              {/* Search & Subject Filter */}
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-violet-500"
                />
              </div>

              <select
                value={selectedSubjectId}
                onChange={e => setSelectedSubjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium border border-gray-200 rounded-xl outline-none bg-white text-gray-700"
              >
                <option value="all">All Subjects ({notes.length})</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Note Documents List */}
            <div className="mt-4 space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredNotes.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  No note documents found.
                </div>
              ) : (
                filteredNotes.map(doc => {
                  const isSelected = currentNote?.id === doc.id
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedNoteId(doc.id)}
                      className={cn(
                        'p-3.5 rounded-xl border text-left cursor-pointer transition-all',
                        isSelected
                          ? 'bg-violet-50 border-violet-300 shadow-sm'
                          : 'bg-white border-gray-100 hover:border-gray-200 hover:bg-gray-50/50'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] font-bold text-violet-700 bg-violet-100/80 px-2 py-0.5 rounded">
                          {doc.subject_name}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {new Date(doc.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="font-semibold text-gray-900 text-sm truncate">{doc.title}</p>
                      <p className="text-xs text-gray-500 truncate mt-1">{doc.summary}</p>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Area: Interactive Note Viewer Workspace */}
        <div className="lg:col-span-8">
          {currentNote ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Header / Title Editor */}
              <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between gap-4">
                <div className="flex-1">
                  {isEditingTitle ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editedTitle}
                        onChange={e => setEditedTitle(e.target.value)}
                        className="px-3 py-1.5 text-base font-bold border border-violet-400 rounded-lg outline-none flex-1"
                      />
                      <button onClick={handleSaveTitle} className="p-2 bg-violet-600 text-white rounded-lg">
                        <Save className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 group">
                      <h2 className="text-xl font-bold text-gray-900">{currentNote.title}</h2>
                      <button
                        onClick={() => {
                          setEditedTitle(currentNote.title)
                          setIsEditingTitle(true)
                        }}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 transition-opacity"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    Subject: <span className="font-semibold text-violet-600">{currentNote.subject_name}</span> • Status:{' '}
                    <span className="text-green-600 font-semibold">{currentNote.status}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDeleteNote(currentNote.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    title="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* AI Transformation Action Toolbar */}
              <div className="px-6 py-3 bg-violet-50/50 border-b border-violet-100 flex items-center gap-2 overflow-x-auto text-xs">
                <span className="font-bold text-violet-800 flex items-center gap-1 shrink-0">
                  <Sparkles className="w-3.5 h-3.5" /> AI Actions:
                </span>
                <button
                  onClick={() => handleTransformNote('Summarize Again')}
                  disabled={isProcessing}
                  className="px-2.5 py-1.5 bg-white border border-violet-200 text-violet-700 rounded-lg font-medium hover:bg-violet-100 whitespace-nowrap"
                >
                  🔄 Summarize Again
                </button>
                <button
                  onClick={() => handleTransformNote('Make Shorter')}
                  disabled={isProcessing}
                  className="px-2.5 py-1.5 bg-white border border-violet-200 text-violet-700 rounded-lg font-medium hover:bg-violet-100 whitespace-nowrap"
                >
                  ⚡ Make Shorter
                </button>
                <button
                  onClick={() => handleTransformNote('Make More Detailed')}
                  disabled={isProcessing}
                  className="px-2.5 py-1.5 bg-white border border-violet-200 text-violet-700 rounded-lg font-medium hover:bg-violet-100 whitespace-nowrap"
                >
                  📖 Make Detailed
                </button>
                <button
                  onClick={() => handleTransformNote("Explain Like I'm 15")}
                  disabled={isProcessing}
                  className="px-2.5 py-1.5 bg-white border border-violet-200 text-violet-700 rounded-lg font-medium hover:bg-violet-100 whitespace-nowrap"
                >
                  💡 Explain Simply
                </button>
                <button
                  onClick={() => router.push(`/quiz?subject=${encodeURIComponent(currentNote.subject_name)}&topic=${encodeURIComponent(currentNote.title)}`)}
                  className="px-2.5 py-1.5 bg-violet-600 text-white rounded-lg font-semibold hover:bg-violet-700 whitespace-nowrap"
                >
                  🎯 Generate Quiz
                </button>
              </div>

              {/* Workspace Navigation Tabs */}
              <div className="flex border-b border-gray-100 px-6 gap-2 overflow-x-auto bg-white">
                {[
                  { id: 'summary', label: 'Summary' },
                  { id: 'key_points', label: `Key Points (${currentNote.key_points.length})` },
                  { id: 'definitions', label: `Definitions (${currentNote.definitions.length})` },
                  { id: 'formulas', label: `Formulas (${currentNote.formulas.length})` },
                  { id: 'flashcards', label: `Flashcards (${currentNote.flashcards.length})` },
                  { id: 'questions', label: `Questions (${currentNote.questions.length})` },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as WorkspaceTab)}
                    className={cn(
                      'py-3 px-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap',
                      activeTab === tab.id
                        ? 'border-violet-600 text-violet-600 font-bold'
                        : 'border-transparent text-gray-500 hover:text-gray-800'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content Panels */}
              <div className="p-6">
                {workspaceError && (
                  <div className="bg-red-50 text-red-600 text-xs p-4 rounded-xl mb-4 border border-red-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{workspaceError}</span>
                    </div>
                    <button
                      onClick={() => {
                        setWorkspaceError('')
                        handleTransformNote('Summarize Again')
                      }}
                      className="px-3 py-1.5 bg-red-600 text-white font-bold text-xs rounded-lg hover:bg-red-700 whitespace-nowrap"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {isProcessing && (
                  <div className="flex items-center justify-center py-12 text-violet-600">
                    <Loader2 className="w-6 h-6 animate-spin mr-2" />
                    <span className="text-sm font-medium">{processingMsg}</span>
                  </div>
                )}

                {!isProcessing && activeTab === 'summary' && (
                  <div className="space-y-4">
                    <div className="p-4 bg-violet-50/50 rounded-xl border border-violet-100">
                      <p className="text-sm text-gray-800 leading-relaxed font-medium">{currentNote.summary}</p>
                    </div>
                    {currentNote.revision_notes.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-bold text-xs text-gray-500 uppercase tracking-wider mb-2">Revision Bullet Points</h4>
                        <ul className="space-y-2">
                          {currentNote.revision_notes.map((bp, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                              <CheckCircle2 className="w-3.5 h-3.5 text-violet-500 shrink-0 mt-0.5" />
                              <span>{bp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {!isProcessing && activeTab === 'key_points' && (
                  <ul className="space-y-3">
                    {currentNote.key_points.map((pt, i) => (
                      <li key={i} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-800 flex items-start gap-3">
                        <span className="w-5 h-5 bg-violet-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {!isProcessing && activeTab === 'definitions' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {currentNote.definitions.map((def, i) => (
                      <div key={i} className="p-4 bg-white border border-gray-200 rounded-xl shadow-xs">
                        <p className="font-bold text-sm text-violet-900 mb-1">{def.term}</p>
                        <p className="text-xs text-gray-600 leading-relaxed">{def.definition}</p>
                      </div>
                    ))}
                  </div>
                )}

                {!isProcessing && activeTab === 'formulas' && (
                  <div className="space-y-3">
                    {currentNote.formulas.map((form, i) => (
                      <div key={i} className="p-4 bg-slate-900 text-white rounded-xl font-mono text-xs shadow-sm">
                        <p className="text-slate-400 font-sans text-xs mb-1 font-semibold">{form.name}</p>
                        <p className="text-emerald-400 text-sm font-bold my-1">{form.formula}</p>
                        <p className="text-slate-400 font-sans text-[11px]">{form.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {!isProcessing && activeTab === 'flashcards' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentNote.flashcards.map(fc => (
                      <div key={fc.id} className="p-4 rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50/40 to-white shadow-xs">
                        <p className="text-xs font-bold text-violet-700 mb-2">Q: {fc.question}</p>
                        <p className="text-xs text-gray-700 bg-white p-3 rounded-lg border border-gray-100 leading-relaxed">
                          A: {fc.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {!isProcessing && activeTab === 'questions' && (
                  <div className="space-y-3">
                    {currentNote.questions.map((q, i) => (
                      <div key={i} className="p-4 bg-gray-50 border border-gray-200 rounded-xl">
                        <p className="font-bold text-xs text-gray-900 mb-1.5">Q{i + 1}: {q.question}</p>
                        <p className="text-xs text-gray-600 bg-white p-3 rounded-lg border border-gray-100 leading-relaxed">
                          Answer: {q.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
              <FileText className="w-12 h-12 text-violet-300 mx-auto mb-3" />
              <p className="text-base font-bold text-gray-900">Select or Create a Note Document</p>
              <p className="text-xs text-gray-500 mt-1 mb-4">Select a document from the left list or create new structured notes.</p>
              <button
                onClick={() => setIsCreating(true)}
                className="bg-violet-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-violet-700"
              >
                + Create / Import Notes
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create New Note Document */}
      {isCreating && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-600" />
              Create AI Study Notes
            </h3>

            {errorMsg && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-4 border border-red-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Note Title</label>
                <input
                  type="text"
                  placeholder="e.g. Thermodynamics - Laws of Conservation"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Assign Subject</label>
                <select
                  value={newSubjectId}
                  onChange={e => setNewSubjectId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none"
                >
                  <option value="">-- Choose Subject --</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Paste Study Material / Notes Text</label>
                <textarea
                  rows={6}
                  placeholder="Paste lecture notes, chapter text, or syllabus material here..."
                  value={newRawText}
                  onChange={e => setNewRawText(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-violet-500 font-mono"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="flex-1 py-2.5 text-xs font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateNote}
                  disabled={isProcessing}
                  className="flex-1 py-2.5 text-xs font-semibold bg-violet-600 text-white rounded-xl hover:bg-violet-700 flex items-center justify-center gap-2"
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate AI Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
