'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getCustomSubjects } from '@/lib/custom-subject-store'
import type { CustomSubject, QuizQuestion } from '@/lib/types'
import { cn, getDifficultyColor } from '@/lib/utils'
import { Trophy, Loader2, CheckCircle2, XCircle, ChevronRight, Brain, RotateCcw, FileText, Sparkles } from 'lucide-react'

type QuizState = 'setup' | 'loading' | 'active' | 'results'

interface QuizResults {
  score: number
  correct: number
  total: number
  weakConcepts: string[]
  strongConcepts: string[]
  recommendations: string[]
  nextSteps: string
}

const PREDEFINED_SUBJECTS = ['Data Structures & Algorithms', 'Machine Learning', 'Physics', 'Chemistry', 'Mathematics', 'Computer Networks', 'Operating Systems', 'Database Management']
const STANDARD_TOPICS: Record<string, string[]> = {
  'Data Structures & Algorithms': ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'Dynamic Programming', 'Sorting', 'Searching', 'Hash Tables'],
  'Machine Learning': ['Linear Regression', 'Neural Networks', 'Decision Trees', 'Clustering', 'SVM', 'Backpropagation'],
  'Physics': ['Mechanics', 'Thermodynamics', 'Electromagnetism', 'Optics', 'Modern Physics'],
  'default': ['Core Concepts', 'Advanced Topics', 'Problem Solving', 'Theory', 'Applications'],
}

function QuizContent() {
  const searchParams = useSearchParams()
  const paramSubject = searchParams.get('subject')
  const paramTopic = searchParams.get('topic')

  const [state, setState] = useState<QuizState>('setup')
  const [customSubjects, setCustomSubjects] = useState<CustomSubject[]>([])
  
  const [subject, setSubject] = useState(paramSubject || 'Computer Architecture')
  const [targetScope, setTargetScope] = useState<'subject' | 'unit' | 'topic' | 'source'>('topic')
  const [selectedUnit, setSelectedUnit] = useState('')
  const [selectedSource, setSelectedSource] = useState('')
  const [topic, setTopic] = useState(paramTopic || 'Cache Memory Mapping')
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const [numQuestions, setNumQuestions] = useState(5)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [results, setResults] = useState<QuizResults | null>(null)
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    const list = getCustomSubjects()
    setCustomSubjects(list)
  }, [])

  // Combine custom subjects and predefined subjects
  const allSubjectNames = [
    ...customSubjects.map(s => s.name),
    ...PREDEFINED_SUBJECTS.filter(s => !customSubjects.some(cs => cs.name === s))
  ]

  const activeCustomSubject = customSubjects.find(s => s.name === subject)

  // Derived available topics based on selected subject
  const availableTopics = activeCustomSubject
    ? activeCustomSubject.units.flatMap(u => u.topics.map(t => t.name))
    : (STANDARD_TOPICS[subject] || STANDARD_TOPICS['default'])

  const availableUnits = activeCustomSubject ? activeCustomSubject.units.map(u => u.name) : []
  const availableSources = activeCustomSubject ? activeCustomSubject.sources.map(s => s.name) : []

  const startQuiz = async () => {
    const quizTopic = targetScope === 'unit' ? selectedUnit : targetScope === 'source' ? selectedSource : topic || 'General Topics'
    if (!quizTopic) return

    setState('loading')

    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          subject,
          topic: quizTopic,
          difficulty,
          numQuestions,
        }),
      })

      if (!res.ok) throw new Error('Failed to generate quiz')
      const data = await res.json()
      setQuestions(data.questions)
      setCurrentIndex(0)
      setAnswers({})
      setResults(null)
      setState('active')
    } catch (err) {
      console.error('Quiz generation error:', err)
      setState('setup')
      alert('Failed to generate quiz. Please try again.')
    }
  }

  const selectAnswer = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }))
  }

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1)
    }
  }

  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1)
    }
  }

  const submitQuiz = async () => {
    setAnalyzing(true)

    const answeredQuestions = questions.map(q => ({
      ...q,
      user_answer: answers[q.id] || '',
      is_correct: answers[q.id] === q.correct_answer,
    }))

    const correct = answeredQuestions.filter(q => q.is_correct).length
    const score = Math.round((correct / questions.length) * 100)

    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyze',
          questions: answeredQuestions,
          topic: targetScope === 'unit' ? selectedUnit : targetScope === 'source' ? selectedSource : topic,
          subject,
        }),
      })

      let analysis = { weakConcepts: [], strongConcepts: [], recommendations: [], nextSteps: '' }
      if (res.ok) {
        const data = await res.json()
        analysis = data.analysis
      }

      setResults({
        score,
        correct,
        total: questions.length,
        ...analysis,
      })
      setQuestions(answeredQuestions)
      setState('results')
    } catch (err) {
      console.error('Analysis error:', err)
      setResults({
        score,
        correct,
        total: questions.length,
        weakConcepts: [],
        strongConcepts: [],
        recommendations: ['Review incorrect answers carefully'],
        nextSteps: 'Practice more on this topic',
      })
      setState('results')
    } finally {
      setAnalyzing(false)
    }
  }

  const resetQuiz = () => {
    setState('setup')
    setQuestions([])
    setAnswers({})
    setResults(null)
    setCurrentIndex(0)
  }

  const currentQuestion = questions[currentIndex]
  const answeredCount = Object.keys(answers).length
  const allAnswered = answeredCount === questions.length

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">AI Quiz Generator</h1>
        <p className="text-gray-500 text-sm mt-0.5">Generate targeted quizzes for any subject, unit, topic, or uploaded material</p>
      </div>

      {/* Setup */}
      {state === 'setup' && (
        <div className="max-w-2xl">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-5 text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-600" />
              Configure Target Quiz
            </h2>

            <div className="space-y-5">
              {/* Select Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Subject</label>
                <select
                  value={subject}
                  onChange={e => {
                    setSubject(e.target.value)
                    setTopic('')
                    setSelectedUnit('')
                    setSelectedSource('')
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-500 outline-none text-sm font-medium text-gray-900"
                >
                  <optgroup label="Custom Subjects">
                    {customSubjects.map(s => <option key={s.id} value={s.name}>✨ {s.name} ({s.sources.length} sources)</option>)}
                  </optgroup>
                  <optgroup label="Predefined Subjects">
                    {PREDEFINED_SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </optgroup>
                </select>
              </div>

              {/* Target Scope Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Quiz Target Scope</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'subject', label: 'Entire Subject' },
                    { id: 'unit', label: 'Specific Unit' },
                    { id: 'topic', label: 'Specific Topic' },
                    { id: 'source', label: 'Uploaded Doc' },
                  ].map(sc => (
                    <button
                      key={sc.id}
                      onClick={() => setTargetScope(sc.id as 'subject' | 'unit' | 'topic' | 'source')}
                      className={cn(
                        'py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all text-center',
                        targetScope === sc.id
                          ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-violet-300'
                      )}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scope Specific Inputs */}
              {targetScope === 'unit' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Unit</label>
                  {availableUnits.length > 0 ? (
                    <select
                      value={selectedUnit}
                      onChange={e => setSelectedUnit(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm"
                    >
                      <option value="">-- Choose Unit --</option>
                      {availableUnits.map(u => <option key={u} value={u}>{u}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={selectedUnit}
                      onChange={e => setSelectedUnit(e.target.value)}
                      placeholder="e.g. Unit 1: Fundamentals"
                      className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 outline-none"
                    />
                  )}
                </div>
              )}

              {targetScope === 'source' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Uploaded Source</label>
                  {availableSources.length > 0 ? (
                    <select
                      value={selectedSource}
                      onChange={e => setSelectedSource(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm"
                    >
                      <option value="">-- Choose Document Source --</option>
                      {availableSources.map(s => <option key={s} value={s}>📄 {s}</option>)}
                    </select>
                  ) : (
                    <p className="text-xs text-amber-600 bg-amber-50 p-3 rounded-xl border border-amber-200">
                      No uploaded document sources for this subject yet. Go to Subject Library to upload PPTs/PDFs.
                    </p>
                  )}
                </div>
              )}

              {(targetScope === 'topic' || targetScope === 'subject') && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Topic</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {availableTopics.slice(0, 9).map(t => (
                      <button
                        key={t}
                        onClick={() => setTopic(t)}
                        className={cn(
                          'px-3 py-2.5 rounded-xl text-xs font-medium border transition-all text-left truncate',
                          topic === t
                            ? 'bg-violet-600 text-white border-violet-600 font-bold'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-violet-300'
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2">
                    <input
                      type="text"
                      value={topic}
                      onChange={e => setTopic(e.target.value)}
                      placeholder="Or type a custom topic..."
                      className="w-full px-3 py-2 text-sm rounded-xl border border-gray-200 focus:border-violet-400 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Difficulty Level</label>
                <div className="flex gap-2">
                  {(['easy', 'medium', 'hard'] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={cn(
                        'flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-all capitalize',
                        difficulty === d
                          ? d === 'easy' ? 'bg-green-500 text-white border-green-500' :
                            d === 'medium' ? 'bg-yellow-500 text-white border-yellow-500' :
                            'bg-red-500 text-white border-red-500'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Count */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Number of Questions: <span className="text-violet-600 font-bold">{numQuestions}</span>
                </label>
                <input
                  type="range"
                  min={3}
                  max={15}
                  value={numQuestions}
                  onChange={e => setNumQuestions(parseInt(e.target.value))}
                  className="w-full accent-violet-600"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>3</span>
                  <span>15</span>
                </div>
              </div>

              <button
                onClick={startQuiz}
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold py-3.5 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-base shadow-md shadow-violet-200"
              >
                <Trophy className="w-5 h-5" />
                Generate Targeted Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {state === 'loading' && (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center mb-4">
            <Brain className="w-8 h-8 text-violet-600 animate-pulse" />
          </div>
          <p className="text-lg font-semibold text-gray-900 mb-1">Generating target quiz...</p>
          <p className="text-gray-400 text-sm">Extracting questions for {subject} — {topic}</p>
        </div>
      )}

      {/* Active Quiz */}
      {state === 'active' && currentQuestion && (
        <div className="max-w-3xl">
          {/* Progress Header */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-700">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className={cn('text-xs px-2 py-0.5 rounded-full', getDifficultyColor(currentQuestion.difficulty))}>
                {currentQuestion.difficulty}
              </span>
            </div>
            <span className="text-sm text-gray-500">{answeredCount}/{questions.length} answered</span>
          </div>

          <div className="w-full h-2 bg-gray-100 rounded-full mb-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-4 shadow-sm">
            <p className="text-lg font-semibold text-gray-900 mb-6 leading-relaxed">
              {currentQuestion.question_text}
            </p>

            <div className="space-y-3">
              {currentQuestion.options?.map((option, i) => {
                const isSelected = answers[currentQuestion.id] === option
                return (
                  <button
                    key={i}
                    onClick={() => selectAnswer(currentQuestion.id, option)}
                    className={cn(
                      'w-full text-left px-4 py-3.5 rounded-xl border text-sm transition-all',
                      isSelected
                        ? 'bg-violet-50 border-violet-400 text-violet-900 font-medium'
                        : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                    )}
                  >
                    <span className={cn(
                      'inline-flex w-6 h-6 rounded-full items-center justify-center text-xs font-bold mr-3',
                      isSelected ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-500'
                    )}>
                      {String.fromCharCode(65 + i)}
                    </span>
                    {option.replace(/^[A-D]\.\s*/, '')}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={prevQuestion}
              disabled={currentIndex === 0}
              className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-40 transition-colors"
            >
              ← Previous
            </button>

            <div className="flex gap-1">
              {questions.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIndex(i)}
                  className={cn(
                    'w-2 h-2 rounded-full transition-all',
                    i === currentIndex ? 'bg-violet-600 w-4' :
                    answers[questions[i].id] ? 'bg-green-400' :
                    'bg-gray-200'
                  )}
                />
              ))}
            </div>

            {currentIndex < questions.length - 1 ? (
              <button
                onClick={nextQuestion}
                className="px-4 py-2.5 text-sm font-medium text-white bg-violet-600 rounded-xl hover:bg-violet-700 transition-colors"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={submitQuiz}
                disabled={!allAnswered || analyzing}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-green-500 rounded-xl hover:bg-green-600 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {analyzing && <Loader2 className="w-4 h-4 animate-spin" />}
                {analyzing ? 'Analyzing...' : `Submit Quiz (${answeredCount}/${questions.length})`}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results */}
      {state === 'results' && results && (
        <div className="max-w-3xl">
          <div className={cn(
            'rounded-2xl p-8 text-center mb-6 shadow-sm',
            results.score >= 80 ? 'bg-green-50 border border-green-100' :
            results.score >= 60 ? 'bg-amber-50 border border-amber-100' :
            'bg-red-50 border border-red-100'
          )}>
            <div className="text-6xl font-bold mb-2" style={{
              color: results.score >= 80 ? '#16a34a' : results.score >= 60 ? '#d97706' : '#dc2626'
            }}>
              {results.score}%
            </div>
            <p className="text-xl font-semibold text-gray-900 mb-1">
              {results.correct}/{results.total} correct
            </p>
            <p className={cn(
              'text-sm font-medium',
              results.score >= 80 ? 'text-green-600' : results.score >= 60 ? 'text-amber-600' : 'text-red-600'
            )}>
              {results.score >= 80 ? '🎉 Excellent! You mastered this target topic!' :
               results.score >= 60 ? '👍 Good effort! A bit more practice needed.' :
               '📚 Keep going! Focus on the weak areas below.'}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={resetQuiz}
              className="flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              New Quiz
            </button>
            <button
              onClick={() => {
                setCurrentIndex(0)
                setAnswers({})
                setState('active')
                setResults(null)
              }}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-medium py-3 rounded-xl hover:opacity-90 transition-opacity"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default function QuizPage() {
  return (
    <Suspense fallback={<DashboardLayout><div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" /></div></DashboardLayout>}>
      <QuizContent />
    </Suspense>
  )
}
