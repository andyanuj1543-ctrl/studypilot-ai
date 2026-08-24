import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { StudyPlan } from '@/lib/models/StudyPlan'
import { StudyTask } from '@/lib/models/StudyTask'
import { getAuthUser } from '@/lib/auth/jwt'

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
      await connectToDatabase()
      const plans = await StudyPlan.find({ userId: authUser.userId }).sort({ createdAt: -1 })
      const tasks = await StudyTask.find({ userId: authUser.userId }).sort({ date: 1 })

      return NextResponse.json({ plans, tasks })
    } catch {
      return NextResponse.json({ plans: [], tasks: [] })
    }
  } catch (error) {
    console.error('GET study plans error:', error)
    return NextResponse.json({ error: 'Failed to fetch study plans' }, { status: 500 })
  }
}
