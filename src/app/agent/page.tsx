'use client'

import { useState, useEffect, useRef } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { getCustomSubjects } from '@/lib/custom-subject-store'
import { addStudentXP } from '@/lib/gamification-store'
import type { ChatMessage, CustomSubject } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  Bot, User, Send, Sparkles, Brain, BookOpen, FileText,
  HelpCircle, Zap, ShieldCheck, Loader2
} from 'lucide-react'

export default function AgentPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_init',
      role: 'assistant',
      content: 'Hello! I am your Source-Aware AI Study Tutor. Ask me questions about your uploaded materials, request quizzes, or ask for step-by-step explanations.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: ['Uploaded Study Materials']
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [subjects, setSubjects] = useState<CustomSubject[]>([])
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const subs = getCustomSubjects()
    setSubjects(subs)
    if (subs.length > 0) setSelectedSubjectId(subs[0].id)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputMessage
    if (!query.trim()) return

    const userMsg: ChatMessage = {
      id: `msg_u_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setMessages(prev => [...prev, userMsg])
    if (!textToSend) setInputMessage('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          subjectId: selectedSubjectId,
          conversationHistory: messages.slice(-4).map(m => ({ role: m.role, content: m.content }))
        })
      })

      if (!res.ok) throw new Error('AI Tutor API error')
      const data = await res.json()

      const assistantMsg: ChatMessage = {
        id: `msg_a_${Date.now()}`,
        role: 'assistant',
        content: data.response || 'I am ready to help you study!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: data.sourcesUsed || ['Uploaded Study Material']
      }

      setMessages(prev => [...prev, assistantMsg])
      addStudentXP(10, 'Asked AI Study Tutor')
    } catch (err) {
      console.error('Chat error:', err)
      const errorMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        role: 'assistant',
        content: 'I had trouble processing that question. Please make sure OpenAI or Gemini keys are set, or try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  const quickActions = [
    'Explain Pipelining step by step',
    'Quiz me on RAW Hazards',
    'Give me a memory hierarchy hint',
    'Revise my weak topics',
    'Make flashcards from my PDF'
  ]

  return (
    <DashboardLayout>
      <div className="flex flex-col h-[calc(100vh-7rem)] bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-violet-900 to-purple-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center font-bold text-white shadow-sm">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-bold text-base">Source-Aware AI Study Tutor</h2>
              <p className="text-xs text-slate-300">Grounded in your uploaded study notes & materials</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedSubjectId}
              onChange={e => setSelectedSubjectId(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold bg-violet-800/80 text-white border border-violet-700 rounded-xl outline-none"
            >
              {subjects.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => {
                setMessages([
                  {
                    id: `msg_init_${Date.now()}`,
                    role: 'assistant',
                    content: 'Conversation reset. Ask me any question about your study materials!',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    sources: ['Uploaded Study Materials']
                  }
                ])
              }}
              className="px-2.5 py-1.5 bg-violet-800/60 hover:bg-violet-700 text-xs font-semibold rounded-xl text-slate-200"
              title="Clear Conversation"
            >
              Clear Chat
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={cn(
                'flex gap-3 max-w-3xl',
                msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
              )}
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                  msg.role === 'user' ? 'bg-purple-600 text-white' : 'bg-violet-100 text-violet-700'
                )}
              >
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className="space-y-1">
                <div
                  className={cn(
                    'p-4 rounded-2xl text-xs leading-relaxed',
                    msg.role === 'user'
                      ? 'bg-violet-600 text-white rounded-tr-none'
                      : 'bg-gray-50 border border-gray-200 text-gray-800 rounded-tl-none'
                  )}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-gray-200/50 flex items-center gap-1.5 text-[10px] text-violet-700 font-semibold">
                      <ShieldCheck className="w-3 h-3 text-violet-600" />
                      <span>Based on: {msg.sources.join(', ')}</span>
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-gray-400 block px-1">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3 max-w-xl text-xs text-violet-600 items-center">
              <Loader2 className="w-4 h-4 animate-spin" /> AI Tutor is searching study materials...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions Bar */}
        <div className="px-6 py-2 bg-violet-50/50 border-t border-gray-100 flex gap-2 overflow-x-auto text-xs">
          {quickActions.map((qa, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(qa)}
              className="px-3 py-1.5 bg-white border border-violet-200 text-violet-700 rounded-full font-medium hover:bg-violet-100 whitespace-nowrap shadow-2xs"
            >
              ⚡ {qa}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-gray-100 bg-white">
          <form
            onSubmit={e => {
              e.preventDefault()
              handleSendMessage()
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              placeholder="Ask anything about your study materials..."
              value={inputMessage}
              onChange={e => setInputMessage(e.target.value)}
              className="flex-1 px-4 py-3 text-sm border border-gray-200 rounded-xl outline-none focus:border-violet-500"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="p-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
