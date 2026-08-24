import { NextRequest, NextResponse } from 'next/server'
import { analyzeSyllabus } from '@/lib/ai/syllabus-analyzer'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { syllabusText, subject } = body

    if (!syllabusText?.trim() || !subject?.trim()) {
      return NextResponse.json(
        { error: 'syllabusText and subject are required' },
        { status: 400 }
      )
    }

    if (syllabusText.length > 10000) {
      return NextResponse.json(
        { error: 'Syllabus text too long. Please limit to 10,000 characters.' },
        { status: 400 }
      )
    }

    const result = await analyzeSyllabus(syllabusText, subject)
    return NextResponse.json({ result })
  } catch (error) {
    console.error('Analyze syllabus error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze syllabus. Please try again.' },
      { status: 500 }
    )
  }
}
