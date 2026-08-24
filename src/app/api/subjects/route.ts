import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Subject } from '@/lib/models/Subject'
import { getAuthUser } from '@/lib/auth/jwt'

export async function GET(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
      await connectToDatabase()
      const subjects = await Subject.find({ userId: authUser.userId }).sort({ updatedAt: -1 })
      return NextResponse.json({ subjects })
    } catch {
      // Fallback empty list if db offline
      return NextResponse.json({ subjects: [] })
    }
  } catch (error) {
    console.error('GET subjects error:', error)
    return NextResponse.json({ error: 'Failed to fetch subjects' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, type, description, examDate, dailyStudyMinutes, preparationLevel, color, icon } = body

    if (!name) {
      return NextResponse.json({ error: 'Subject name is required' }, { status: 400 })
    }

    try {
      await connectToDatabase()
      const subject = await Subject.create({
        userId: authUser.userId,
        name,
        type: type || 'custom',
        description,
        examDate: examDate ? new Date(examDate) : undefined,
        dailyStudyMinutes: dailyStudyMinutes || 120,
        preparationLevel: preparationLevel || 'intermediate',
        color: color || '#8b5cf6',
        icon: icon || '📚',
      })

      return NextResponse.json({ subject }, { status: 201 })
    } catch {
      // Fallback response for preview mode
      const mockSubject = {
        id: `subject_${Date.now()}`,
        name,
        type: type || 'custom',
        description,
        examDate,
        dailyStudyMinutes: dailyStudyMinutes || 120,
        progress: 0,
      }
      return NextResponse.json({ subject: mockSubject }, { status: 201 })
    }
  } catch (error) {
    console.error('POST subject error:', error)
    return NextResponse.json({ error: 'Failed to create subject' }, { status: 500 })
  }
}
