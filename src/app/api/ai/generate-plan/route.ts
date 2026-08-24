import { NextRequest, NextResponse } from 'next/server'
import { generateStudyPlan } from '@/lib/ai/study-plan-generator'
import { connectToDatabase } from '@/lib/db/mongodb'
import { StudyPlan } from '@/lib/models/StudyPlan'
import { StudyTask } from '@/lib/models/StudyTask'
import { getAuthUser } from '@/lib/auth/jwt'
import type { StudyPlanGenerationInput } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    const body: StudyPlanGenerationInput & { subjectId?: string } = await request.json()

    if (!body.subject || !body.examDate || !body.studyHoursPerDay) {
      return NextResponse.json(
        { error: 'Subject, exam date, and study hours are required' },
        { status: 400 }
      )
    }

    const plan = await generateStudyPlan(body)

    // Store in MongoDB Atlas if user and subjectId exist
    if (authUser && body.subjectId) {
      try {
        await connectToDatabase()
        const planDoc = await StudyPlan.create({
          userId: authUser.userId,
          subjectId: body.subjectId,
          overview: plan.overview,
          totalDays: plan.totalDays,
        })

        if (plan.dailyPlan && plan.dailyPlan.length > 0) {
          await StudyTask.insertMany(
            plan.dailyPlan.map((t) => ({
              userId: authUser.userId,
              subjectId: body.subjectId,
              planId: planDoc._id,
              date: t.date,
              topicName: t.topicName,
              taskType: t.taskType,
              estimatedHours: t.estimatedHours,
              priority: t.priority,
              notes: t.notes,
            }))
          )
        }
      } catch (dbErr) {
        console.warn('StudyPlan MongoDB save warning:', dbErr)
      }
    }

    return NextResponse.json({ plan })
  } catch (error) {
    console.error('Generate plan error:', error)
    return NextResponse.json(
      { error: 'Failed to generate study plan. Please try again.' },
      { status: 500 }
    )
  }
}
