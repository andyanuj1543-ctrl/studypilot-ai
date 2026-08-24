import { NextRequest, NextResponse } from 'next/server'
import { recalculateStudyPlan } from '@/lib/ai/adaptive-planner'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { currentPlan, quizAttempts, completedTaskIds, missedTaskIds, daysRemaining, hoursPerDay, subjectName } = body

    if (!currentPlan || !subjectName) {
      return NextResponse.json(
        { error: 'Current study plan and subject name are required' },
        { status: 400 }
      )
    }

    const result = await recalculateStudyPlan({
      currentPlan: currentPlan || [],
      quizAttempts: quizAttempts || [],
      completedTaskIds: completedTaskIds || [],
      missedTaskIds: missedTaskIds || [],
      daysRemaining: daysRemaining || 14,
      hoursPerDay: hoursPerDay || 2,
      subjectName,
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Adapt plan error:', error)
    return NextResponse.json(
      { error: 'Failed to adapt study plan. Please try again.' },
      { status: 500 }
    )
  }
}
