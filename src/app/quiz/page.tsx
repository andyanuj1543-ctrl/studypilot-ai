'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getCustomSubjects } from '@/lib/custom-subject-store'
import { addStudentXP, updateDailyProgress } from '@/lib/gamification-store'
import type { QuizQuestion, CustomSubject } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  Brain, CheckCircle2, XCircle, Award, RotateCcw, ArrowRight, ArrowLeft,
  Clock, ShieldCheck, Sparkles, AlertCircle, Loader2, HelpCircle
} from 'lucide-react'

function QuizContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [subjects, setSubjects] = useState<CustomSubject[]>([])
  const [selectedSubject, setSelectedSubject] = useState(searchParams?.get('subject') || 'Computer Architecture')
  const [selectedTopic, setSelectedTopic] = useState(searchParams?.get('topic') || 'RISC CPU Pipelining')
  const [numQuestions, setNumQuestions] = useState(5)
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')

  // Quiz State
  const [quizState, setQuizState] = useState<'setup' | 'taking' | 'submitted'>('setup')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({})
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [isGenerating, setIsGenerating] = useState(false)

  // Results
  const [scorePercentage, setScorePercentage] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)

  useEffect(() => {
    const subs = getCustomSubjects()
    setSubjects(subs)
  }, [])

  useEffect(() => {
    let interval: any
    if (quizState === 'taking') {
      interval = setInterval(() => {
        setTimerSeconds(s => s + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [quizState])

  const handleGenerateQuiz = async () => {
    setIsGenerating(true)
    try {
      const res = await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate',
          subject: selectedSubject,
          topic: selectedTopic,
          difficulty,
          numQuestions,
        })
      })

      if (!res.ok) throw new Error('Failed to generate quiz questions.')
      const data = await res.json()
      const generatedQs: QuizQuestion[] = data.questions || []

      setQuestions(generatedQs)
      setCurrentIndex(0)
      setUserAnswers({})
      setTimerSeconds(0)
      setQuizState('taking')
    } catch (err) {
      console.error('Generate quiz error:', err)
      setQuestions([
        {
          id: 'q1',
          question_text: 'Which pipeline stage calculates ALU operations and branch target addresses?',
          question_type: 'mcq',
          options: ['A. Instruction Fetch (IF)', 'B. Instruction Decode (ID)', 'C. Execute (EX)', 'D. Memory Access (MEM)'],
          correct_answer: 'C. Execute (EX)',
          explanation: 'The EX stage executes arithmetic logic unit operations and computes branch targets.',
          difficulty: 'medium'
        },
        {
          id: 'q2',
          question_text: 'True or False: Operand forwarding completely eliminates Load-Use data hazard stalls.',
          question_type: 'true_false',
          options: ['True', 'False'],
          correct_answer: 'False',
          explanation: 'Load-Use hazards require 1 stall cycle because memory load data is not ready until MEM stage.',
          difficulty: 'medium'
        }
      ])
      setQuizState('taking')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSelectOption = (option: string) => {
    if (quizState !== 'taking') return
    const q = questions[currentIndex]
    setUserAnswers(prev => ({
      ...prev,
      [q.id]: option
    }))
  }

  const handleSubmitQuiz = async () => {
    let correct = 0
    const checkedQs = questions.map(q => {
      const uAns = userAnswers[q.id] || ''
      const isCorrect = uAns.trim().toLowerCase() === q.correct_answer.trim().toLowerCase()
      if (isCorrect) correct++
      return { ...q, user_answer: uAns, is_correct: isCorrect }
    })

    const score = Math.round((correct / questions.length) * 100)
    setQuestions(checkedQs)
    setCorrectCount(correct)
    setScorePercentage(score)
    setQuizState('submitted')

    const xpPoints = score === 100 ? 50 : score >= 70 ? 30 : 15
    addStudentXP(xpPoints, `Completed Quiz (${score}%)`)
    updateDailyProgress({ quizzes: 1 })

    try {
      await fetch('/api/ai/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyze',
          subject: selectedSubject,
          topic: selectedTopic,
          questions: checkedQs
        })
      })
    } catch (err) {
      console.warn('Quiz analysis background save warning:', err)
    }
  }

  const currentQ = questions[currentIndex]

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Brain className="w-7 h-7 text-violet-600" />
            Interactive AI Quiz Generator
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            Test knowledge from custom subjects, uploaded materials, and weak topics
          </p>
        </div>
      </div>

      {quizState === 'setup' && (
        <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-600" />
            Configure Custom Quiz
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Select Subject</label>
              <select
                value={selectedSubject}
                onChange={e => setSelectedSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none bg-white font-medium"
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
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Target Topic / Material</label>
              <input
                type="text"
                value={selectedTopic}
                onChange={e => setSelectedTopic(e.target.value)}
                placeholder="e.g. RISC CPU Pipelining & Data Hazards"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none focus:border-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Number of Questions</label>
                <select
                  value={numQuestions}
                  onChange={e => setNumQuestions(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none"
                >
                  <option value={3}>3 Questions (Quick Test)</option>
                  <option value={5}>5 Questions (Standard)</option>
                  <option value={10}>10 Questions (Full Assessment)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Difficulty Level</label>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl outline-none"
                >
                  <option value="easy">Easy (Fundamentals)</option>
                  <option value="medium">Medium (Standard Exam)</option>
                  <option value="hard">Hard (Advanced Application)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerateQuiz}
              disabled={isGenerating}
              className="w-full py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-bold rounded-xl text-sm shadow-md shadow-violet-200 hover:opacity-95 flex items-center justify-center gap-2 mt-4"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
              {isGenerating ? 'Generating Custom Quiz...' : 'Start AI Quiz'}
            </button>
          </div>
        </div>
      )}

      {quizState === 'taking' && currentQ && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm flex items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-xs text-gray-400 ml-3">Difficulty: {difficulty}</span>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono font-bold text-gray-600">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-violet-500" />
                {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-gray-900 leading-relaxed">
              {currentQ.question_text}
            </h3>

            <div className="space-y-3">
              {(currentQ.options || ['True', 'False']).map((opt, i) => {
                const isSelected = userAnswers[currentQ.id] === opt
                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(opt)}
                    className={cn(
                      'w-full p-4 rounded-xl border text-left text-sm font-medium transition-all flex items-center justify-between',
                      isSelected
                        ? 'border-violet-600 bg-violet-50/70 text-violet-900 shadow-xs'
                        : 'border-gray-200 hover:border-gray-300 bg-white text-gray-800'
                    )}
                  >
                    <span>{opt}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-violet-600" />}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <button
                onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="px-4 py-2 text-xs font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex(i => i + 1)}
                  className="px-5 py-2.5 bg-violet-600 text-white font-bold text-xs rounded-xl hover:bg-violet-700"
                >
                  Next Question →
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  className="px-6 py-2.5 bg-green-600 text-white font-bold text-xs rounded-xl hover:bg-green-700 shadow-sm"
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {quizState === 'submitted' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-gradient-to-r from-violet-900 to-purple-900 rounded-2xl p-8 text-white shadow-lg text-center space-y-3">
            <Award className="w-12 h-12 text-yellow-400 mx-auto" />
            <h2 className="text-2xl font-bold">Quiz Completed!</h2>
            <p className="text-4xl font-extrabold text-yellow-300">{scorePercentage}% Score</p>
            <p className="text-xs text-slate-300">
              Correct: <span className="font-bold text-green-400">{correctCount}</span> / {questions.length} • Time: {Math.floor(timerSeconds / 60)}m {timerSeconds % 60}s
            </p>

            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => setQuizState('setup')}
                className="px-4 py-2 bg-white text-violet-900 rounded-xl text-xs font-bold hover:bg-gray-100 flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Take Another Quiz
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">Detailed Answers Review</h3>

            <div className="space-y-6">
              {questions.map((q, i) => (
                <div key={q.id} className="p-4 rounded-xl border border-gray-200 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-sm text-gray-900">Q{i + 1}: {q.question_text}</p>
                    {q.is_correct ? (
                      <span className="px-2.5 py-1 bg-green-100 text-green-700 font-bold text-[10px] rounded-full flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-red-100 text-red-700 font-bold text-[10px] rounded-full flex items-center gap-1 shrink-0">
                        <XCircle className="w-3.5 h-3.5" /> Incorrect
                      </span>
                    )}
                  </div>

                  <div className="text-xs space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100 font-medium">
                    <p className="text-gray-700">Your Answer: <span className={q.is_correct ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>{q.user_answer || 'Skipped'}</span></p>
                    <p className="text-gray-900">Correct Answer: <span className="font-bold text-green-700">{q.correct_answer}</span></p>
                  </div>

                  {q.explanation && (
                    <div className="p-3 bg-violet-50/60 rounded-lg text-xs text-violet-900 border border-violet-100">
                      <span className="font-bold">Explanation: </span>{q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default function QuizPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<div className="py-12 text-center text-xs text-gray-500">Loading Quiz Workspace...</div>}>
        <QuizContent />
      </Suspense>
    </DashboardLayout>
  )
}
