import { NextRequest, NextResponse } from 'next/server'
import { performWebSearchExpansion } from '@/lib/ai/content-ingestion'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { subjectName, topicName, query } = body

    if (!subjectName || !topicName || !query) {
      return NextResponse.json(
        { error: 'subjectName, topicName, and query are required' },
        { status: 400 }
      )
    }

    const searchResult = await performWebSearchExpansion(subjectName, topicName, query)
    return NextResponse.json({ result: searchResult })
  } catch (error) {
    console.error('Web search API error:', error)
    return NextResponse.json(
      { error: 'Failed to perform web search' },
      { status: 500 }
    )
  }
}
