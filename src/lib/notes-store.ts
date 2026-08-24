import type { NoteDocument } from './types'

const NOTES_STORAGE_KEY = 'studypilot_notes_documents'

const INITIAL_NOTE_DOCS: NoteDocument[] = [
  {
    id: 'note_comp_arch_1',
    subject_id: 'subject_comp_arch',
    subject_name: 'Computer Architecture',
    title: 'Thermodynamics & CPU Pipeline Core Principles',
    status: 'READY',
    raw_text: 'Thermodynamics laws define energy conservation and entropy transfer in computational physical systems.',
    summary: 'Comprehensive analysis of RISC processor 5-stage instruction pipelining (IF, ID, EX, MEM, WB) and hardware data hazard mitigation via forwarding paths.',
    key_points: [
      'Instruction Fetch (IF) loads instructions from I-Cache into Instruction Register (IR).',
      'Instruction Decode (ID) decodes opcodes and reads register file operands.',
      'Execute (EX) computes ALU operations and calculates branch target addresses.',
      'Data Hazards (RAW) are resolved without stalls using internal ALU operand forwarding.'
    ],
    definitions: [
      { term: 'Pipelining', definition: 'An implementation technique where multiple instructions are overlapped in execution.' },
      { term: 'Data Hazard', definition: 'Occurs when an instruction depends on the result of a previous instruction that has not completed execution.' },
      { term: 'Forwarding Path', definition: 'Hardware routing of calculated ALU result directly to subsequent stage inputs without waiting for register writeback.' }
    ],
    formulas: [
      { name: 'Speedup Equation', formula: 'Speedup = CPI_unpipelined / CPI_pipelined', description: 'Theoretical speedup ratio achieved by N-stage instruction pipelining.' },
      { name: 'Clock Cycle Time', formula: 'Cycle Time = Max(Stage Delay) + Overhead', description: 'Governed by the longest stage latency in the hardware pipeline.' }
    ],
    flashcards: [
      {
        id: 'fc_note_1',
        subject_id: 'subject_comp_arch',
        topic_name: 'Pipelining',
        question: 'What are the 5 stages of a classic RISC pipeline?',
        answer: 'Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM), Write-Back (WB).',
        source_name: 'Uploaded Lecture Notes',
        is_mastered: true,
      },
      {
        id: 'fc_note_2',
        subject_id: 'subject_comp_arch',
        topic_name: 'Hazards',
        question: 'How does operand forwarding mitigate Read-After-Write (RAW) hazards?',
        answer: 'Forwarding routes the ALU execution result directly to the EX stage inputs of subsequent instructions, bypassing the WB stage.',
        source_name: 'Uploaded Lecture Notes',
        is_mastered: false,
      }
    ],
    questions: [
      {
        question: 'Differentiate between structural hazards and data hazards in RISC processors.',
        answer: 'Structural hazards arise from hardware resource conflicts, whereas data hazards arise from data dependencies between overlapping instructions.',
        topic: 'Pipeline Hazards'
      }
    ],
    revision_notes: [
      'CPI ideal = 1 cycle per instruction.',
      'Forwarding eliminates RAW stalls except for Load-Use hazards which require 1 stall cycle.'
    ],
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString()
  }
]

export function getStoredNotes(): NoteDocument[] {
  if (typeof window === 'undefined') return INITIAL_NOTE_DOCS
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(INITIAL_NOTE_DOCS))
      return INITIAL_NOTE_DOCS
    }
    return JSON.parse(raw)
  } catch {
    return INITIAL_NOTE_DOCS
  }
}

export function saveStoredNotes(notes: NoteDocument[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes))
    window.dispatchEvent(new Event('studypilot_notes_change'))
  } catch (err: any) {
    console.warn('⚠️ LocalStorage QuotaExceededError in notes-store. Truncating raw_text for storage efficiency...', err?.message)
    try {
      const lightweightNotes = notes.map(n => ({
        ...n,
        raw_text: n.raw_text && n.raw_text.length > 500 ? n.raw_text.slice(0, 500) + '... [truncated for storage]' : n.raw_text
      }))
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(lightweightNotes))
      window.dispatchEvent(new Event('studypilot_notes_change'))
    } catch (retryErr) {
      console.error('Failed to save notes to LocalStorage after optimization:', retryErr)
    }
  }
}

export function createNewNoteDoc(noteDoc: Omit<NoteDocument, 'id' | 'created_at' | 'updated_at'>): NoteDocument {
  const current = getStoredNotes()
  const newNoteDoc: NoteDocument = {
    ...noteDoc,
    id: `note_${Date.now()}`,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  saveStoredNotes([newNoteDoc, ...current])
  return newNoteDoc
}

export function updateNoteDoc(id: string, updates: Partial<NoteDocument>): NoteDocument | null {
  const current = getStoredNotes()
  const idx = current.findIndex(n => n.id === id)
  if (idx === -1) return null

  const updated: NoteDocument = {
    ...current[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  }
  current[idx] = updated
  saveStoredNotes(current)
  return updated
}

export function deleteNoteDoc(id: string): boolean {
  const current = getStoredNotes()
  const filtered = current.filter(n => n.id !== id)
  saveStoredNotes(filtered)
  return true
}
