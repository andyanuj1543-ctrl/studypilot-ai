'use client'

import type { CustomSubject, SubjectSource, CustomUnit, CustomTopicItem, Flashcard } from '@/lib/types'

const SUBJECTS_KEY = 'studypilot_custom_subjects_v1'

// Pre-seeded default custom subject: Computer Architecture
const INITIAL_COMPUTER_ARCHITECTURE: CustomSubject = {
  id: 'subject_comp_arch',
  user_id: 'default',
  name: 'Computer Architecture',
  description: 'Computer organization, instruction set architectures, CPU pipelining, and memory hierarchy.',
  is_custom: true,
  color: '#8b5cf6',
  icon: '💻',
  exam_name: 'Computer Architecture Midterm',
  exam_date: '2026-09-15',
  study_hours_per_day: 2,
  preparation_level: 'intermediate',
  overall_progress: 58,
  weak_topics: ['Cache Memory', 'Instruction Pipelining', 'CPU Scheduling'],
  created_at: new Date().toISOString(),
  sources: [
    {
      id: 'src_1',
      subject_id: 'subject_comp_arch',
      name: 'Unit 1 & 2 College PPT.pptx',
      type: 'ppt',
      content: `Unit 1: Computer Organization & Hardware Architecture. CPU structure, System Bus, Control Unit, ALU registers. Unit 2: Cache Memory & Memory Hierarchy. L1, L2, L3 Cache mapping, Cache lines, Write-through vs Write-back policy, Cache misses (Compulsory, Capacity, Conflict).`,
      char_count: 320,
      summary: 'University lecture slides covering hardware components and cache mapping techniques.',
      created_at: new Date().toISOString(),
    },
    {
      id: 'src_2',
      subject_id: 'subject_comp_arch',
      name: "Professor's Lecture Notes.pdf",
      type: 'pdf',
      content: `Instruction Pipelining & Hazards. 5-stage pipeline: IF, ID, EX, MEM, WB. Structural hazards, Data hazards (RAW, WAR, WAW), Control hazards (Branch prediction, Branch delay slots). CPU Scheduling & Performance metrics: Clock cycles per instruction (CPI), MIPS rating, Speedup calculation.`,
      char_count: 450,
      summary: 'Comprehensive notes detailing 5-stage pipeline execution, hazard handling, and performance metrics.',
      created_at: new Date().toISOString(),
    }
  ],
  units: [
    {
      id: 'u1',
      subject_id: 'subject_comp_arch',
      name: 'Unit 1: Computer Organization',
      order_index: 0,
      completion_percentage: 92,
      topics: [
        { id: 't1_1', unit_id: 'u1', name: 'Introduction to System Structure', level: 2, priority: 'medium', difficulty: 'easy', estimated_hours: 2, is_completed: true, is_weak: false, completion_percentage: 100, subtopics: ['Von Neumann Model', 'System Bus'] },
        { id: 't1_2', unit_id: 'u1', name: 'CPU Registers & Instruction Cycle', level: 2, priority: 'high', difficulty: 'medium', estimated_hours: 2, is_completed: true, is_weak: false, completion_percentage: 100, subtopics: ['PC, MAR, MDR, IR', 'Fetch-Decode-Execute'] },
        { id: 't1_3', unit_id: 'u1', name: 'Control Unit & ALU Architecture', level: 2, priority: 'medium', difficulty: 'medium', estimated_hours: 2, is_completed: false, is_weak: false, completion_percentage: 75, subtopics: ['Hardwired vs Microprogrammed', 'ALU Flags'] }
      ]
    },
    {
      id: 'u2',
      subject_id: 'subject_comp_arch',
      name: 'Unit 2: Memory Hierarchy & Cache',
      order_index: 1,
      completion_percentage: 71,
      topics: [
        { id: 't2_1', unit_id: 'u2', name: 'RAM, ROM & Main Memory', level: 2, priority: 'medium', difficulty: 'easy', estimated_hours: 2, is_completed: true, is_weak: false, completion_percentage: 100, subtopics: ['DRAM vs SRAM', 'Memory Bus Timing'] },
        { id: 't2_2', unit_id: 'u2', name: 'Cache Memory Mapping', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 3, is_completed: false, is_weak: true, completion_percentage: 50, subtopics: ['Direct Mapping', 'Associative Mapping', 'Set-Associative'] },
        { id: 't2_3', unit_id: 'u2', name: 'Cache Write Policies & Miss Types', level: 2, priority: 'high', difficulty: 'medium', estimated_hours: 2, is_completed: false, is_weak: true, completion_percentage: 60, subtopics: ['Write-Through vs Write-Back', '3 Cs of Cache Misses'] }
      ]
    },
    {
      id: 'u3',
      subject_id: 'subject_comp_arch',
      name: 'Unit 3: Instruction Pipelining',
      order_index: 2,
      completion_percentage: 48,
      topics: [
        { id: 't3_1', unit_id: 'u3', name: '5-Stage RISC Pipeline', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 3, is_completed: false, is_weak: true, completion_percentage: 50, subtopics: ['IF, ID, EX, MEM, WB', 'Pipeline Registers'] },
        { id: 't3_2', unit_id: 'u3', name: 'Pipeline Hazards & Solutions', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 4, is_completed: false, is_weak: true, completion_percentage: 40, subtopics: ['Data Hazards (RAW)', 'Forwarding / Bypassing', 'Branch Prediction'] }
      ]
    },
    {
      id: 'u4',
      subject_id: 'subject_comp_arch',
      name: 'Unit 4: CPU Performance & Scheduling',
      order_index: 3,
      completion_percentage: 32,
      topics: [
        { id: 't4_1', unit_id: 'u4', name: 'CPI & Performance Equation', level: 2, priority: 'medium', difficulty: 'medium', estimated_hours: 2, is_completed: false, is_weak: false, completion_percentage: 40, subtopics: ['Clock Rate', 'CPU Time Formula'] },
        { id: 't4_2', unit_id: 'u4', name: 'CPU Scheduling Algorithms', level: 2, priority: 'high', difficulty: 'hard', estimated_hours: 3, is_completed: false, is_weak: true, completion_percentage: 25, subtopics: ['FCFS', 'SJF', 'Round Robin', 'Multi-level Queue'] }
      ]
    }
  ]
}

export function getCustomSubjects(): CustomSubject[] {
  if (typeof window === 'undefined') return [INITIAL_COMPUTER_ARCHITECTURE]
  try {
    const raw = localStorage.getItem(SUBJECTS_KEY)
    if (!raw) {
      const initial = [INITIAL_COMPUTER_ARCHITECTURE]
      localStorage.setItem(SUBJECTS_KEY, JSON.stringify(initial))
      return initial
    }
    return JSON.parse(raw)
  } catch {
    return [INITIAL_COMPUTER_ARCHITECTURE]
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
  localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects))
  window.dispatchEvent(new Event('studypilot_subject_change'))
}

export function getCustomSubjectById(id: string): CustomSubject | null {
  const subjects = getCustomSubjects()
  return subjects.find(s => s.id === id) || null
}

export function deleteCustomSubject(id: string): void {
  if (typeof window === 'undefined') return
  const subjects = getCustomSubjects().filter(s => s.id !== id)
  localStorage.setItem(SUBJECTS_KEY, JSON.stringify(subjects))
  window.dispatchEvent(new Event('studypilot_subject_change'))
}

export function addSourceToSubject(subjectId: string, source: Omit<SubjectSource, 'id' | 'created_at'>): SubjectSource {
  const subject = getCustomSubjectById(subjectId)
  if (!subject) throw new Error('Subject not found')

  const newSource: SubjectSource = {
    ...source,
    id: `src_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    created_at: new Date().toISOString(),
  }

  subject.sources.push(newSource)
  saveCustomSubject(subject)
  return newSource
}

export function removeSourceFromSubject(subjectId: string, sourceId: string): void {
  const subject = getCustomSubjectById(subjectId)
  if (!subject) return
  subject.sources = subject.sources.filter(s => s.id !== sourceId)
  saveCustomSubject(subject)
}

export function updateSubjectUnits(subjectId: string, units: CustomUnit[]): void {
  const subject = getCustomSubjectById(subjectId)
  if (!subject) return
  subject.units = units
  
  // Recalculate progress
  let totalTopics = 0
  let completedTopics = 0
  units.forEach(u => {
    u.topics.forEach(t => {
      totalTopics++
      if (t.is_completed) completedTopics++
    })
  })
  subject.overall_progress = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0
  saveCustomSubject(subject)
}
