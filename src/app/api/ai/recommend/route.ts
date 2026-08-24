import { NextRequest, NextResponse } from 'next/server'
import { getWhatToStudyNow, generateAIRecommendations } from '@/lib/ai/recommendation-engine'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Performance } from '@/lib/models/Performance'
import { AIRecommendation } from '@/lib/models/AIRecommendation'
import { getAuthUser } from '@/lib/auth/jwt'
import type { PerformanceSnapshot, StudyPlanDay } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    const body = await request.json()
    const { action, performance, todaysTasks, examDate, recentQuizScores, subjectId } = body

    if (action === 'what-now') {
      if (!performance || !examDate) {
        return NextResponse.json(
          { error: 'Performance data and exam date are required' },
          { status: 400 }
        )
      }

      const currentTime = new Date().toLocaleTimeString()
      const recommendation = await getWhatToStudyNow(
        performance as PerformanceSnapshot,
        (todaysTasks || []) as StudyPlanDay[],
        currentTime,
        examDate
      )

      if (authUser) {
        try {
          await connectToDatabase()
          await AIRecommendation.create({
            userId: authUser.userId,
            subjectId: subjectId || undefined,
            recommendationType: 'study_now',
            title: recommendation.recommendation,
            description: recommendation.reasoning,
            action: `${recommendation.taskType}: ${recommendation.topic}`,
            priority: 'high',
          })
        } catch (dbErr) {
          console.warn('Recommendation save warning:', dbErr)
        }
      }

      return NextResponse.json({ recommendation })
    }

    if (action === 'general') {
      if (!performance || !examDate) {
        return NextResponse.json(
          { error: 'Performance data and exam date are required' },
          { status: 400 }
        )
      }

      const recommendations = await generateAIRecommendations(
        performance as PerformanceSnapshot,
        examDate,
        recentQuizScores || []
      )

      return NextResponse.json({ recommendations })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Recommend API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    )
  }
}
