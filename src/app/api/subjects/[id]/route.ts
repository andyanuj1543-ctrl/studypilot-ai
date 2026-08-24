import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Subject } from '@/lib/models/Subject'
import { Unit } from '@/lib/models/Unit'
import { Topic } from '@/lib/models/Topic'
import { Source } from '@/lib/models/Source'
import { getAuthUser } from '@/lib/auth/jwt'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const authUser = getAuthUser(request)
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
      await connectToDatabase()
      const subject = await Subject.findOne({ _id: id, userId: authUser.userId })
      if (!subject) {
        return NextResponse.json({ error: 'Subject not found' }, { status: 404 })
      }

      const units = await Unit.find({ subjectId: id, userId: authUser.userId }).sort({ order: 1 })
      const topics = await Topic.find({ subjectId: id, userId: authUser.userId })
      const sources = await Source.find({ subjectId: id, userId: authUser.userId })

      return NextResponse.json({
        subject,
        units,
        topics,
        sources,
      })
    } catch {
      return NextResponse.json({ error: 'Subject resource unavailable' }, { status: 404 })
    }
  } catch (error) {
    console.error('GET subject by id error:', error)
    return NextResponse.json({ error: 'Failed to fetch subject details' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const authUser = getAuthUser(request)
    if (!authUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
      await connectToDatabase()
      await Subject.deleteOne({ _id: id, userId: authUser.userId })
      await Unit.deleteMany({ subjectId: id, userId: authUser.userId })
      await Topic.deleteMany({ subjectId: id, userId: authUser.userId })
      await Source.deleteMany({ subjectId: id, userId: authUser.userId })

      return NextResponse.json({ success: true })
    } catch {
      return NextResponse.json({ success: true })
    }
  } catch (error) {
    console.error('DELETE subject error:', error)
    return NextResponse.json({ error: 'Failed to delete subject' }, { status: 500 })
  }
}
