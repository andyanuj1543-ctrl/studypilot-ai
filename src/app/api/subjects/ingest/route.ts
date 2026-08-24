import { NextRequest, NextResponse } from 'next/server'
import { ingestContent } from '@/lib/ai/content-ingestion'
import { processDocumentForRAG } from '@/lib/ai/rag-service'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Source } from '@/lib/models/Source'
import { DocumentChunk } from '@/lib/models/DocumentChunk'
import { Unit } from '@/lib/models/Unit'
import { Topic } from '@/lib/models/Topic'
import { getAuthUser } from '@/lib/auth/jwt'

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    const body = await request.json()
    const { subjectId, subjectName, sources } = body

    if (!subjectName || !sources || !Array.isArray(sources)) {
      return NextResponse.json(
        { error: 'Subject name and sources array are required' },
        { status: 400 }
      )
    }

    // Process multi-source content via AI content ingestion
    const result = await ingestContent({ subjectName, sources })

    // Store in MongoDB Atlas if DB is connected
    if (authUser && subjectId) {
      try {
        await connectToDatabase()

        for (const src of sources) {
          const sourceDoc = await Source.create({
            userId: authUser.userId,
            subjectId,
            title: src.name || 'Uploaded Source',
            sourceType: src.type || 'pasted_text',
            status: 'COMPLETED',
            rawText: src.content || '',
            tokenCount: src.content ? src.content.split(/\s+/).length : 0,
          })

          // Process document chunks for RAG
          if (src.content && src.content.length > 20) {
            const chunks = await processDocumentForRAG(
              sourceDoc._id.toString(),
              subjectId,
              authUser.userId,
              src.content
            )

            await DocumentChunk.insertMany(
              chunks.map((c) => ({
                userId: authUser.userId,
                subjectId,
                sourceId: sourceDoc._id,
                chunkIndex: c.chunkIndex,
                content: c.content,
                embedding: c.embedding,
              }))
            )
          }
        }

        // Store extracted units and topics
        if (result.units && result.units.length > 0) {
          for (let i = 0; i < result.units.length; i++) {
            const u = result.units[i]
            const unitDoc = await Unit.create({
              userId: authUser.userId,
              subjectId,
              name: u.name,
              order: i + 1,
            })

            if (u.topics && u.topics.length > 0) {
              await Topic.insertMany(
                u.topics.map((t) => ({
                  userId: authUser.userId,
                  subjectId,
                  unitId: unitDoc._id,
                  name: t.name,
                  priority: t.priority || 'medium',
                  difficulty: t.difficulty || 'medium',
                  estimatedHours: t.estimatedHours || 2,
                  subtopics: t.subtopics || [],
                }))
              )
            }
          }
        }
      } catch (dbErr) {
        console.warn('MongoDB Atlas store warning during ingestion:', dbErr)
      }
    }

    return NextResponse.json({
      status: 'COMPLETED',
      result,
    })
  } catch (error) {
    console.error('Ingest API error:', error)
    return NextResponse.json(
      { error: 'Failed to process study material. Please try again.' },
      { status: 500 }
    )
  }
}
