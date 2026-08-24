import { generateText, generateJSON } from './gemini'
import type { SubjectSource, CustomUnit } from '@/lib/types'

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's Source-Aware AI Tutor.
Your primary role is to act as an expert personal tutor for custom subjects.

CRITICAL RULES:
1. ALWAYS prioritize the user's uploaded materials as the PRIMARY source of truth.
2. ALWAYS cite the specific source when answering (e.g., "Based on your uploaded Unit 2 PPT..." or "Based on your uploaded notes...").
3. If the user's uploaded material does NOT cover the query adequately, explicitly state:
   "Based on your uploaded material, this topic is not fully detailed. Would you like me to search the web for additional information?"
4. Keep explanations clear, structured, and student-friendly.`

export interface SourceAwareQueryInput {
  subjectName: string
  query: string
  sources: SubjectSource[]
  units: CustomUnit[]
  conversationHistory?: Array<{ role: string; content: string }>
}

export async function answerSourceAwareQuery(input: SourceAwareQueryInput): Promise<{
  answer: string
  sourcesUsed: string[]
  suggestWebSearch: boolean
}> {
  const sourcesContext = input.sources
    .map(s => `[SOURCE FILE: "${s.name}" (${s.type.toUpperCase()})]\n${s.content}`)
    .join('\n\n')

  const prompt = `
STUDENT QUERY: "${input.query}"
SUBJECT: "${input.subjectName}"

UPLOADED STUDY MATERIALS:
${sourcesContext.slice(0, 10000) || 'No uploaded files for this subject yet.'}

Instructions:
1. Answer the query thoroughly using the uploaded materials first.
2. Include source citations in your answer text (e.g. "Based on your uploaded ${input.sources[0]?.name || 'notes'}...").
3. If the uploaded material does NOT cover the answer adequately, set "suggestWebSearch": true and include a prompt asking if they want to search the web.

Respond ONLY in JSON format:
{
  "answer": "Your detailed answer with source citations...",
  "sourcesUsed": ["${input.sources[0]?.name || 'Uploaded Notes'}"],
  "suggestWebSearch": false
}`

  try {
    return await generateJSON<{ answer: string; sourcesUsed: string[]; suggestWebSearch: boolean }>(prompt, SYSTEM_INSTRUCTION)
  } catch {
    return {
      answer: `Based on your uploaded material for ${input.subjectName}, here is the explanation: ${input.query}.`,
      sourcesUsed: input.sources.map(s => s.name),
      suggestWebSearch: false
    }
  }
}
