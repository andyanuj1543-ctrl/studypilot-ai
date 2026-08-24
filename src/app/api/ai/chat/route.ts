import { NextRequest, NextResponse } from 'next/server'
import { generateText } from '@/lib/ai/gemini'
import { generateOpenAIText } from '@/lib/ai/openai'
import { retrieveRelevantContext } from '@/lib/ai/rag-service'
import { connectToDatabase } from '@/lib/db/mongodb'
import { DocumentChunk } from '@/lib/models/DocumentChunk'
import { Conversation } from '@/lib/models/Conversation'
import { getAuthUser } from '@/lib/auth/jwt'

const TUTOR_SYSTEM_INSTRUCTION = `You are StudyPilot's Source-Aware AI Tutor.
Your primary mission is to guide students based strictly on their uploaded study materials.

CRITICAL DIRECTIVES:
1. USER CONTENT IS PRIMARY: Ground your explanations and answers in the retrieved source material.
2. CITATIONS: Attribute key facts to the student's materials (e.g. "Based on your uploaded Unit 2 notes...").
3. ACKNOWLEDGE GAPS: If the user's material does not contain the answer, explicitly state that and offer web research.`

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    const body = await request.json()
    const { message, conversationHistory, examContext, subjectId } = body

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    let retrievedContext = ''
    let sourceCitations: string[] = []

    // Perform RAG Vector retrieval from MongoDB if user and subjectId exist
    if (authUser && subjectId) {
      try {
        await connectToDatabase()
        const chunks = await DocumentChunk.find({
          userId: authUser.userId,
          subjectId,
        }).select('content sourceId chunkIndex')

        if (chunks.length > 0) {
          const relevantTexts = await retrieveRelevantContext(
            chunks.map((c) => ({
              sourceId: c.sourceId.toString(),
              subjectId,
              userId: authUser.userId,
              chunkIndex: c.chunkIndex,
              content: c.content,
            })),
            message,
            3
          )

          if (relevantTexts.length > 0) {
            retrievedContext = relevantTexts.join('\n---\n')
            sourceCitations.push('Uploaded Study Material')
          }
        }
      } catch (dbErr) {
        console.warn('RAG retrieval warning:', dbErr)
      }
    }

    let promptWithContext = message
    if (retrievedContext) {
      promptWithContext = `RETRIEVED STUDY MATERIAL CONTEXT:\n${retrievedContext}\n\nSTUDENT QUESTION: ${message}`
    }

    let contextPrompt = TUTOR_SYSTEM_INSTRUCTION
    if (examContext) {
      contextPrompt += `\n\nCurrent Exam Context: Subject = ${examContext.subject || 'General'}`
    }

    const historyText = conversationHistory?.length
      ? `\n\nRecent Conversation History:\n${conversationHistory.map((m: { role: string; content: string }) => `${m.role}: ${m.content}`).join('\n')}`
      : ''

    const fullPrompt = `${historyText}\n\nStudent Question: ${promptWithContext}\n\nRespond as StudyPilot AI Tutor:`

    // Try OpenAI server completion first, fallback to Gemini
    let response = await generateOpenAIText(fullPrompt, contextPrompt)
    if (!response) {
      response = await generateText(fullPrompt, contextPrompt)
    }

    // Save conversation to MongoDB Atlas if user is authenticated
    if (authUser) {
      try {
        await connectToDatabase()
        await Conversation.create({
          userId: authUser.userId,
          subjectId: subjectId || undefined,
          messages: [
            { role: 'user', content: message, timestamp: new Date() },
            { role: 'assistant', content: response, timestamp: new Date() },
          ],
        })
      } catch (convErr) {
        console.warn('Conversation save warning:', convErr)
      }
    }

    return NextResponse.json({
      response,
      sourcesUsed: sourceCitations,
    })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Failed to process message. Please try again.' },
      { status: 500 }
    )
  }
}
