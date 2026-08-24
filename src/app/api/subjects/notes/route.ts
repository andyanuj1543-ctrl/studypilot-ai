import { NextRequest, NextResponse } from 'next/server'
import { generateJSON } from '@/lib/ai/gemini'
import type { GeneratedNotes } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { subjectName, sources, topicName } = body

    if (!subjectName || !sources || !Array.isArray(sources)) {
      return NextResponse.json(
        { error: 'subjectName and sources array are required' },
        { status: 400 }
      )
    }

    const sourcesText = sources.map((s: { name: string; content: string }) => `[Source: ${s.name}]\n${s.content}`).join('\n\n')

    const prompt = `
Generate comprehensive study notes, flashcards, and exam questions for "${subjectName}" ${topicName ? `(Focus Topic: "${topicName}")` : ''}:

STUDY MATERIALS:
${sourcesText.slice(0, 10000)}

Respond ONLY in JSON format:
{
  "subject_id": "custom",
  "summary": "High-level 3-sentence summary of key concepts...",
  "short_notes": [
    "Key Note 1: Clear explanation...",
    "Key Note 2: Core principle...",
    "Key Note 3: Important relationship..."
  ],
  "flashcards": [
    {
      "id": "fc1",
      "subject_id": "custom",
      "topic_name": "${topicName || 'Core Concepts'}",
      "question": "What is the primary function of...?",
      "answer": "Detailed answer...",
      "source_name": "${sources[0]?.name || 'Uploaded Notes'}",
      "is_mastered": false
    },
    {
      "id": "fc2",
      "subject_id": "custom",
      "topic_name": "${topicName || 'Core Concepts'}",
      "question": "Explain the difference between...",
      "answer": "Clear distinction...",
      "source_name": "${sources[0]?.name || 'Uploaded Notes'}",
      "is_mastered": false
    }
  ],
  "important_questions": [
    {
      "question": "What are the key steps involved in...?",
      "answer": "Detailed explanation of steps...",
      "topic": "${topicName || 'General'}"
    }
  ],
  "revision_bullet_points": [
    "Quick Revision 1: Formula / Core Rule",
    "Quick Revision 2: Crucial Definition"
  ],
  "exam_focused_questions": [
    "Explain the theoretical and practical implications of...",
    "Compare and contrast the performance trade-offs of..."
  ]
}`

    const notes = await generateJSON<GeneratedNotes>(prompt)
    return NextResponse.json({ notes })
  } catch (error) {
    console.error('Generate notes API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate study notes' },
      { status: 500 }
    )
  }
}
