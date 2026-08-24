'use client'

import { useState, useRef } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Upload, FileText, Brain, Loader2, X, BookOpen, HelpCircle, List } from 'lucide-react'

interface AnalysisResult {
  summary: string
  keyConceptuals: string[]
  topics: string[]
  mcqs: Array<{ question: string; options: string[]; answer: string }>
  shortAnswers: Array<{ question: string; answer: string }>
}

export default function NotesPage() {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [activeTab, setActiveTab] = useState<'summary' | 'mcqs' | 'questions'>('summary')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    setFile(f)
    // Read as text (works for .txt; for PDF we'd need pdf-parse on server)
    const reader = new FileReader()
    reader.onload = (e) => setText(e.target?.result as string || '')
    reader.readAsText(f)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  const analyze = async () => {
    if (!text.trim()) return
    setAnalyzing(true)
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Analyze these study notes and provide:
1. A concise summary (3-5 sentences)
2. Key concepts list (bullet points)
3. Topics covered
4. 3 MCQ questions with 4 options each and correct answer
5. 3 short answer questions with answers

Notes:
${text.slice(0, 3000)}

Respond in JSON format:
{
  "summary": "...",
  "keyConceptuals": ["concept1", "concept2"],
  "topics": ["topic1", "topic2"],
  "mcqs": [{"question": "...", "options": ["A. ...", "B. ...", "C. ...", "D. ..."], "answer": "A. ..."}],
  "shortAnswers": [{"question": "...", "answer": "..."}]
}`,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        try {
          // Try to parse JSON from AI response
          const cleaned = data.response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
          const parsed = JSON.parse(cleaned)
          setResult(parsed)
        } catch {
          setResult({
            summary: data.response.slice(0, 500),
            keyConceptuals: [],
            topics: [],
            mcqs: [],
            shortAnswers: [],
          })
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Notes & PDF Analysis</h1>
        <p className="text-gray-500 text-sm mt-0.5">Upload your study material — AI will extract key concepts and generate practice questions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload & Input */}
        <div className="space-y-4">
          {/* Drop zone */}
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center cursor-pointer hover:border-violet-300 hover:bg-violet-50/30 transition-all"
          >
            <input ref={fileRef} type="file" accept=".txt,.pdf,.md" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-3" />
            {file ? (
              <div>
                <p className="font-medium text-violet-700">{file.name}</p>
                <p className="text-xs text-gray-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <>
                <p className="font-medium text-gray-700">Drop file or click to upload</p>
                <p className="text-xs text-gray-400 mt-1">.txt, .pdf, .md files supported</p>
              </>
            )}
          </div>

          {/* Or paste text */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Or paste your notes directly</label>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Paste your study notes here... The AI will analyze the content, identify key concepts, and generate practice questions."
              rows={10}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm resize-none"
            />
            <p className="text-xs text-gray-400 mt-1">{text.length} / 10,000 characters</p>
          </div>

          <button
            onClick={analyze}
            disabled={!text.trim() || analyzing}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {analyzing ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing notes...</> : <><Brain className="w-5 h-5" /> Analyze with AI</>}
          </button>
        </div>

        {/* Results */}
        <div>
          {analyzing && (
            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl border border-gray-100">
              <Brain className="w-10 h-10 text-violet-500 animate-pulse mb-3" />
              <p className="font-medium text-gray-700">AI is reading your notes...</p>
              <p className="text-sm text-gray-400 mt-1">Extracting concepts and generating questions</p>
            </div>
          )}

          {!result && !analyzing && (
            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl border border-gray-100">
              <FileText className="w-10 h-10 text-gray-200 mb-3" />
              <p className="text-gray-400">Upload or paste your notes to get started</p>
            </div>
          )}

          {result && !analyzing && (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              {/* Tabs */}
              <div className="flex border-b border-gray-100">
                {([
                  { id: 'summary', label: 'Summary', icon: BookOpen },
                  { id: 'mcqs', label: `MCQs (${result.mcqs.length})`, icon: HelpCircle },
                  { id: 'questions', label: 'Q&A', icon: List },
                ] as const).map(tab => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-medium transition-colors ${
                        activeTab === tab.id ? 'text-violet-700 border-b-2 border-violet-600' : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>

              <div className="p-5 max-h-[600px] overflow-y-auto">
                {activeTab === 'summary' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                      <p className="text-sm text-gray-700 leading-relaxed">{result.summary}</p>
                    </div>
                    {result.topics.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Topics Covered</h3>
                        <div className="flex flex-wrap gap-2">
                          {result.topics.map(t => (
                            <span key={t} className="text-xs bg-violet-50 text-violet-700 px-2.5 py-1 rounded-full border border-violet-100">{t}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {result.keyConceptuals.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Key Concepts</h3>
                        <ul className="space-y-1.5">
                          {result.keyConceptuals.map((c, i) => (
                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                              <span className="text-violet-500 mt-0.5">•</span>
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'mcqs' && (
                  <div className="space-y-6">
                    {result.mcqs.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center py-8">No MCQs generated</p>
                    ) : result.mcqs.map((mcq, i) => (
                      <div key={i} className="border border-gray-100 rounded-xl p-4">
                        <p className="font-medium text-gray-900 mb-3">Q{i + 1}: {mcq.question}</p>
                        <div className="space-y-2">
                          {mcq.options.map((opt, j) => (
                            <div key={j} className={`text-sm px-3 py-2 rounded-lg ${opt === mcq.answer ? 'bg-green-50 text-green-800 border border-green-100 font-medium' : 'bg-gray-50 text-gray-700'}`}>
                              {opt === mcq.answer && '✓ '}{opt}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'questions' && (
                  <div className="space-y-4">
                    {result.shortAnswers.length === 0 ? (
                      <p className="text-gray-400 text-sm text-center py-8">No Q&A generated</p>
                    ) : result.shortAnswers.map((qa, i) => (
                      <div key={i} className="border border-gray-100 rounded-xl p-4">
                        <p className="font-semibold text-gray-900 mb-2">Q{i + 1}: {qa.question}</p>
                        <div className="bg-green-50 rounded-lg p-3">
                          <p className="text-sm text-green-800">{qa.answer}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
