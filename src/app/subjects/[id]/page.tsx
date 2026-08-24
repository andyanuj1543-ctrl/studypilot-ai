'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getCustomSubjectById, saveCustomSubject } from '@/lib/custom-subject-store'
import { getStoredNotes } from '@/lib/notes-store'
import { addStudentXP } from '@/lib/gamification-store'
import type { CustomSubject, SubjectSource, NoteDocument } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  BookOpen, UploadCloud, FileText, Brain, Calendar, Clock,
  Trash2, Plus, Sparkles, AlertCircle, CheckCircle2, Loader2, ArrowLeft, Download
} from 'lucide-react'

type SubjectTab = 'overview' | 'materials' | 'notes' | 'quizzes' | 'progress'

export default function SubjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const router = useRouter()
  const [subject, setSubject] = useState<CustomSubject | null>(null)
  const [activeTab, setActiveTab] = useState<SubjectTab>('materials')
  const [notes, setNotes] = useState<NoteDocument[]>([])

  // Upload States
  const [isUploading, setIsUploading] = useState(false)
  const [pastedText, setPastedText] = useState('')
  const [fileName, setFileName] = useState('')
  const [fileType, setFileType] = useState<'pdf' | 'ppt' | 'doc' | 'txt' | 'csv' | 'md'>('pdf')
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  useEffect(() => {
    const sub = getCustomSubjectById(resolvedParams.id)
    if (sub) {
      setSubject(sub)
    } else {
      const demoSub: CustomSubject = {
        id: resolvedParams.id,
        user_id: 'user_demo',
        name: resolvedParams.id === 'comp-arch' ? 'Computer Architecture' : 'Quantum Computing',
        description: 'Advanced CPU pipelines, cache hierarchies, and memory mapping.',
        is_custom: true,
        color: '#8b5cf6',
        exam_date: '2026-09-15',
        study_hours_per_day: 2,
        preparation_level: 'intermediate',
        overall_progress: 65,
        sources: [
          {
            id: 'src_1',
            subject_id: resolvedParams.id,
            name: 'Unit 1 RISC Core.pdf',
            type: 'pdf',
            content: 'Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM), Write-Back (WB).',
            size_bytes: 2450000,
            char_count: 12000,
            status: 'READY',
            created_at: new Date().toISOString()
          }
        ],
        units: [
          {
            id: 'u1',
            subject_id: resolvedParams.id,
            name: 'Unit 1: CPU Pipeline & Registers',
            order_index: 1,
            completion_percentage: 80,
            topics: [
              {
                id: 't1',
                unit_id: 'u1',
                name: 'Pipelining & Hazards',
                level: 2,
                priority: 'high',
                difficulty: 'medium',
                estimated_hours: 3,
                is_completed: true,
                is_weak: false,
                completion_percentage: 100,
                subtopics: ['RAW Hazards', 'Forwarding Paths']
              }
            ]
          }
        ],
        weak_topics: ['Cache Mapping', 'Pipelining Hazards'],
        created_at: new Date().toISOString()
      }
      setSubject(demoSub)
    }

    const allNotes = getStoredNotes().filter(n => n.subject_id === resolvedParams.id || n.subject_name === subject?.name)
    setNotes(allNotes)
  }, [resolvedParams.id, subject?.name])

  const handleUploadMaterial = async () => {
    const supportedTypes = ['pdf', 'ppt', 'pptx', 'doc', 'docx', 'txt', 'csv', 'md']
    if (!supportedTypes.includes(fileType.toLowerCase())) {
      setErrorMsg('This file type is not yet supported.')
      return
    }

    if (!fileName.trim() || !pastedText.trim()) {
      setErrorMsg('Please provide a file title and study text content.')
      return
    }

    setIsUploading(true)
    setErrorMsg('')
    setSuccessMsg('')

    try {
      // API call to Ingestion Pipeline
      const res = await fetch('/api/subjects/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subjectId: resolvedParams.id,
          subjectName: subject?.name || 'Custom Subject',
          sources: [
            { name: fileName, type: fileType, content: pastedText }
          ]
        })
      })

      if (!res.ok) throw new Error('Ingestion pipeline failed.')

      const newSource: SubjectSource = {
        id: `src_${Date.now()}`,
        subject_id: resolvedParams.id,
        name: `${fileName}.${fileType}`,
        type: fileType,
        content: pastedText,
        size_bytes: pastedText.length * 2,
        char_count: pastedText.length,
        status: 'READY',
        created_at: new Date().toISOString()
      }

      if (subject) {
        const updatedSources = [newSource, ...subject.sources]
        const updatedSubject = { ...subject, sources: updatedSources }
        saveCustomSubject(updatedSubject)
        setSubject(updatedSubject)
      }

      addStudentXP(30, 'Uploaded new study material')
      setSuccessMsg('Material processed & uploaded successfully!')
      setFileName('')
      setPastedText('')
    } catch (err) {
      console.error('Upload error:', err)
      setErrorMsg('Failed to process uploaded file.')
    } finally {
      setIsUploading(false)
    }
  }

  if (!subject) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-gray-500">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-violet-600" />
          Loading Subject...
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      {/* Back Button */}
      <button
        onClick={() => router.push('/subjects')}
        className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Subjects
      </button>

      {/* Subject Header */}
      <div className="bg-gradient-to-r from-violet-900 via-purple-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-500/30 border border-violet-400/40 text-violet-200">
                Custom Subject
              </span>
              <span className="text-xs text-slate-300 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Exam: {subject.exam_date || 'Upcoming'}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold">{subject.name}</h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">{subject.description || 'Custom study material repository & adaptive learning track.'}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push(`/quiz?subject=${encodeURIComponent(subject.name)}`)}
              className="px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <Brain className="w-4 h-4" /> Start Practice Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex border-b border-gray-200 mb-6 gap-2 overflow-x-auto bg-white rounded-xl px-4 pt-2 shadow-xs">
        {[
          { id: 'materials', label: `Materials (${subject.sources.length})`, icon: UploadCloud },
          { id: 'overview', label: 'Overview & Units', icon: BookOpen },
          { id: 'notes', label: `Notes (${notes.length})`, icon: FileText },
          { id: 'progress', label: 'Progress & Weak Areas', icon: Clock },
        ].map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SubjectTab)}
              className={cn(
                'py-3 px-4 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap',
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600 font-bold'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab: Materials & Upload */}
      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Upload Form Box */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-violet-600" />
              Upload Study Material
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Supported formats: PDF, PPT, PPTX, DOC, DOCX, TXT, CSV, MD
            </p>

            {errorMsg && (
              <div className="bg-red-50 text-red-600 text-xs p-3 rounded-xl mb-4 border border-red-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="bg-green-50 text-green-700 text-xs p-3 rounded-xl mb-4 border border-green-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Material Title / Name</label>
                <input
                  type="text"
                  placeholder="e.g. Unit 2 Memory Hierarchy Notes"
                  value={fileName}
                  onChange={e => setFileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">File Format Type</label>
                <select
                  value={fileType}
                  onChange={e => setFileType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none"
                >
                  <option value="pdf">PDF Document (.pdf)</option>
                  <option value="ppt">PowerPoint Presentation (.ppt / .pptx)</option>
                  <option value="doc">Word Document (.doc / .docx)</option>
                  <option value="txt">Text File (.txt)</option>
                  <option value="csv">CSV Data (.csv)</option>
                  <option value="md">Markdown (.md)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Material Content / Extracted Text</label>
                <textarea
                  rows={5}
                  placeholder="Paste lecture slides text, document chapters, or syllabus text..."
                  value={pastedText}
                  onChange={e => setPastedText(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-violet-500 font-mono"
                />
              </div>

              <button
                type="button"
                onClick={handleUploadMaterial}
                disabled={isUploading}
                className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-violet-200"
              >
                {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                {isUploading ? 'Ingesting Material...' : 'Process & Upload Material'}
              </button>
            </div>
          </div>

          {/* Materials List */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h3 className="text-base font-bold text-gray-900 mb-3">Uploaded Materials ({subject.sources.length})</h3>

              {subject.sources.length === 0 ? (
                <div className="text-center py-12 text-gray-400 text-xs border border-dashed border-gray-200 rounded-xl">
                  No materials uploaded yet. Use the form on the left to upload your study files.
                </div>
              ) : (
                <div className="space-y-3">
                  {subject.sources.map(src => (
                    <div key={src.id} className="p-4 bg-gray-50 border border-gray-200 rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-violet-100 text-violet-700 rounded-xl flex items-center justify-center font-bold text-xs uppercase">
                          {src.type}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-gray-900">{src.name}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            {src.char_count} chars • Uploaded {new Date(src.created_at).toLocaleDateString()} • Status:{' '}
                            <span className="text-green-600 font-semibold">{src.status || 'READY'}</span>
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => router.push(`/notes?subject=${resolvedParams.id}`)}
                        className="px-3 py-1.5 bg-white border border-gray-200 hover:border-violet-300 text-violet-700 text-xs font-semibold rounded-lg shadow-2xs"
                      >
                        Generate Notes
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Overview & Units */}
      {activeTab === 'overview' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-gray-900">Structured Syllabus Units</h3>
          <div className="space-y-4">
            {subject.units.map(unit => (
              <div key={unit.id} className="p-4 border border-gray-200 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-sm text-gray-900">{unit.name}</h4>
                  <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full">
                    {unit.completion_percentage}% Mastered
                  </span>
                </div>

                <div className="space-y-2">
                  {unit.topics.map(topic => (
                    <div key={topic.id} className="p-3 bg-gray-50 rounded-lg text-xs flex items-center justify-between">
                      <span className="font-medium text-gray-800">{topic.name}</span>
                      <span className={cn(
                        'px-2 py-0.5 rounded text-[10px] font-bold uppercase',
                        topic.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      )}>
                        {topic.priority} Priority
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Notes */}
      {activeTab === 'notes' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-4">Subject Notes Documents</h3>
          {notes.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs">
              No notes documents generated yet for this subject.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {notes.map(n => (
                <div key={n.id} className="p-4 border border-gray-200 rounded-xl">
                  <p className="font-bold text-sm text-gray-900">{n.title}</p>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{n.summary}</p>
                  <button
                    onClick={() => router.push('/notes')}
                    className="mt-3 text-xs font-bold text-violet-600 hover:underline"
                  >
                    Open in Notes Workspace →
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Progress */}
      {activeTab === 'progress' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-gray-900">Preparation Progress & Weak Topics</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-violet-50 rounded-xl border border-violet-100">
              <p className="text-xs text-gray-500 font-semibold">Overall Mastery</p>
              <p className="text-2xl font-bold text-violet-900 mt-1">{subject.overall_progress}%</p>
            </div>
            <div className="p-4 bg-red-50 rounded-xl border border-red-100">
              <p className="text-xs text-gray-500 font-semibold">Weak Topics Identified</p>
              <p className="text-2xl font-bold text-red-700 mt-1">{subject.weak_topics.length}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl border border-green-100">
              <p className="text-xs text-gray-500 font-semibold">Materials Ingested</p>
              <p className="text-2xl font-bold text-green-700 mt-1">{subject.sources.length}</p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
