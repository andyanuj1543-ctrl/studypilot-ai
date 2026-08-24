import type { CustomSubject, SubjectSource } from './types'

export const SUBJECTS_KEY = 'studypilot_custom_subjects_v1'

export const INITIAL_COMPUTER_ARCHITECTURE: CustomSubject = {
  id: 'subject_comp_arch_def',
  user_id: 'user_default',
  name: 'Computer Architecture',
  description: 'CPU Pipelining, Instruction Sets, Cache Hierarchies, and Memory Management.',
  is_custom: false,
  color: '#7c3aed',
  icon: 'Cpu',
  exam_name: 'Final Semester Exam',
  exam_date: '2026-09-15',
  study_hours_per_day: 2,
  preparation_level: 'intermediate',
  overall_progress: 65,
  sources: [
    {
      id: 'src_ca_1',
      subject_id: 'subject_comp_arch_def',
      name: '5-Stage RISC Pipeline Overview.pdf',
      type: 'pdf',
      content: 'The 5-stage RISC instruction pipeline consists of Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM), and Write-Back (WB). Hazards occur due to data dependencies and branch control.',
      char_count: 3200,
      summary: 'Comprehensive analysis of RISC 5-stage pipeline and hazard resolution.',
      created_at: new Date().toISOString(),
    }
  ],
  units: [
    {
      id: 'unit_ca_1',
      subject_id: 'subject_comp_arch_def',
      name: 'Unit 1: Instruction Set Architecture & Pipelining',
      order_index: 1,
      completion_percentage: 80,
      topics: [
        {
          id: 'topic_ca_1',
          unit_id: 'unit_ca_1',
          name: '5-Stage Pipeline Execution',
          level: 2,
          priority: 'high',
          difficulty: 'medium',
          estimated_hours: 3,
          is_completed: true,
          is_weak: false,
          completion_percentage: 100,
          subtopics: ['Instruction Fetch (IF)', 'Instruction Decode (ID)', 'Execute (EX)', 'Memory (MEM)', 'Writeback (WB)']
        },
        {
          id: 'topic_ca_2',
          unit_id: 'unit_ca_1',
          name: 'Data Hazards & Forwarding Paths',
          level: 2,
          priority: 'high',
          difficulty: 'hard',
          estimated_hours: 4,
          is_completed: false,
          is_weak: true,
          completion_percentage: 40,
          subtopics: ['Read-After-Write (RAW)', 'Load-Use Stalls', 'ALU Forwarding']
        }
      ]
    },
    {
      id: 'unit_ca_2',
      subject_id: 'subject_comp_arch_def',
      name: 'Unit 2: Memory Hierarchy & Cache Design',
      order_index: 2,
      completion_percentage: 50,
      topics: [
        {
          id: 'topic_ca_3',
          unit_id: 'unit_ca_2',
          name: 'Cache Memory & Placement Policies',
          level: 2,
          priority: 'high',
          difficulty: 'hard',
          estimated_hours: 4,
          is_completed: false,
          is_weak: true,
          completion_percentage: 30,
          subtopics: ['Direct Mapped', 'Set Associative', 'Write-Through vs Write-Back']
        }
      ]
    }
  ],
  weak_topics: ['Data Hazards & Forwarding Paths', 'Cache Memory & Placement Policies'],
  created_at: new Date().toISOString()
}

export function getCustomSubjects(): CustomSubject[] {
  if (typeof window === 'undefined') return [INITIAL_COMPUTER_ARCHITECTURE]
  try {
    const raw = localStorage.getItem(SUBJECTS_KEY)
    if (!raw) {
      const initial = [INITIAL_COMPUTER_ARCHITECTURE]
      safeSetLocalStorageItem(SUBJECTS_KEY, initial)
      return initial
    }
    return JSON.parse(raw)
  } catch {
    return [INITIAL_COMPUTER_ARCHITECTURE]
  }
}

export function safeSetLocalStorageItem(key: string, subjects: CustomSubject[]): void {
  if (typeof window === 'undefined') return

  // Strip heavy content strings for storage
  const lightweightSubjects = subjects.map(sub => ({
    ...sub,
    sources: (sub.sources || []).map(src => ({
      ...src,
      content: src.content && src.content.length > 200
        ? src.content.slice(0, 200) + '...'
        : src.content
    }))
  }))

  try {
    localStorage.setItem(key, JSON.stringify(lightweightSubjects))
  } catch (err: any) {
    console.warn('⚠️ LocalStorage QuotaExceededError caught. Purging legacy cache keys...', err?.message)
    try {
      // Clear legacy bloated keys to free up space
      localStorage.removeItem('studypilot_custom_subjects')
      localStorage.removeItem('studypilot_notes_documents')
      localStorage.removeItem('studypilot_student_gamification')

      // Save only latest 3 subjects with minimal payload
      const minimalSubjects = lightweightSubjects.slice(-3).map(sub => ({
        ...sub,
        sources: (sub.sources || []).map(src => ({
          id: src.id,
          subject_id: src.subject_id,
          name: src.name,
          type: src.type,
          content: '',
          char_count: src.char_count,
          created_at: src.created_at
        }))
      }))
      localStorage.setItem(key, JSON.stringify(minimalSubjects))
    } catch (finalErr) {
      console.error('Critical storage quota error. Operating in memory:', finalErr)
    }
  }
}

export function saveCustomSubject(subject: CustomSubject): void {
  if (typeof window === 'undefined') return
  const subjects = getCustomSubjects()
  const idx = subjects.findIndex(s => s.id === subject.id)
  if (idx >= 0) {
    subjects[idx] = subject
  } else {
    subjects.push(subject)
  }

  safeSetLocalStorageItem(SUBJECTS_KEY, subjects)
  window.dispatchEvent(new Event('studypilot_subject_change'))
}

export function getCustomSubjectById(id: string): CustomSubject | null {
  const subjects = getCustomSubjects()
  return subjects.find(s => s.id === id) || null
}

export function deleteCustomSubject(id: string): void {
  if (typeof window === 'undefined') return
  const subjects = getCustomSubjects().filter(s => s.id !== id)
  safeSetLocalStorageItem(SUBJECTS_KEY, subjects)
  window.dispatchEvent(new Event('studypilot_subject_change'))
}

export function addSourceToSubject(subjectId: string, source: Omit<SubjectSource, 'id' | 'created_at'>): SubjectSource {
  const subject = getCustomSubjectById(subjectId)
  if (!subject) throw new Error('Subject not found')

  const newSource: SubjectSource = {
    ...source,
    id: `source_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    created_at: new Date().toISOString()
  }

  subject.sources.unshift(newSource)
  saveCustomSubject(subject)
  return newSource
}

export function updateTopicStatus(
  subjectId: string,
  topicId: string,
  updates: { is_completed?: boolean; is_weak?: boolean; completion_percentage?: number }
): void {
  const subject = getCustomSubjectById(subjectId)
  if (!subject) return

  for (const unit of subject.units) {
    const topic = unit.topics.find(t => t.id === topicId)
    if (topic) {
      if (updates.is_completed !== undefined) topic.is_completed = updates.is_completed
      if (updates.is_weak !== undefined) topic.is_weak = updates.is_weak
      if (updates.completion_percentage !== undefined) topic.completion_percentage = updates.completion_percentage
      break
    }
  }

  const allTopics = subject.units.flatMap(u => u.topics)
  const completedTopics = allTopics.filter(t => t.is_completed).length
  subject.overall_progress = allTopics.length ? Math.round((completedTopics / allTopics.length) * 100) : 0
  subject.weak_topics = allTopics.filter(t => t.is_weak).map(t => t.name)

  saveCustomSubject(subject)
}
