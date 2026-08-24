import { NextRequest, NextResponse } from 'next/server'
import { generateQuiz, analyzeQuizResults } from '@/lib/ai/quiz-generator'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Quiz } from '@/lib/models/Quiz'
import { QuizAttempt } from '@/lib/models/QuizAttempt'
import { Performance } from '@/lib/models/Performance'
import { AIRecommendation } from '@/lib/models/AIRecommendation'
import { Topic } from '@/lib/models/Topic'
import { getAuthUser } from '@/lib/auth/jwt'
import type { QuizQuestion } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const authUser = getAuthUser(request)
    const body = await request.json()
    const { action, subject, topic, difficulty, numQuestions, questions, subjectId } = body

    if (action === 'generate') {
      if (!subject || !topic || !difficulty || !numQuestions) {
        return NextResponse.json(
          { error: 'Subject, topic, difficulty and numQuestions are required' },
          { status: 400 }
        )
      }

      const generatedQuestions = await generateQuiz({ subject, topic, difficulty, numQuestions })

      // Store Quiz in MongoDB Atlas
      if (authUser) {
        try {
          await connectToDatabase()
          await Quiz.create({
            userId: authUser.userId,
            subjectId: subjectId || undefined,
            topicName: topic,
            difficulty,
            questions: generatedQuestions.map((q) => ({
              questionText: q.question_text,
              questionType: q.question_type,
              options: q.options,
              correctAnswer: q.correct_answer,
              explanation: q.explanation,
              difficulty: q.difficulty,
            })),
          })
        } catch (dbErr) {
          console.warn('Quiz MongoDB save warning:', dbErr)
        }
      }

      return NextResponse.json({ questions: generatedQuestions })
    }

    if (action === 'analyze') {
      if (!questions || !topic || !subject) {
        return NextResponse.json(
          { error: 'Questions, topic and subject are required for analysis' },
          { status: 400 }
        )
      }

      const analysis = await analyzeQuizResults(questions as QuizQuestion[], topic, subject)
      const correctCount = (questions as QuizQuestion[]).filter((q) => q.is_correct).length
      const scorePercentage = Math.round((correctCount / questions.length) * 100)

      // Record QuizAttempt and update Performance / Weak Topics in MongoDB Atlas
      if (authUser) {
        try {
          await connectToDatabase()

          await QuizAttempt.create({
            userId: authUser.userId,
            quizId: '65e000000000000000000001',
            subjectId: subjectId || undefined,
            topicName: topic,
            scorePercentage,
            totalQuestions: questions.length,
            correctAnswers: correctCount,
            userAnswers: questions.reduce((acc: Record<string, string>, q: QuizQuestion) => {
              acc[q.id] = q.user_answer || ''
              return acc
            }, {}),
            weakConcepts: analysis.weakConcepts,
            recommendations: analysis.recommendations,
          })

          // Update Topic mastery / weak status
          if (scorePercentage < 65) {
            await Topic.updateOne(
              { userId: authUser.userId, name: topic },
              { $set: { isWeak: true } }
            )

            await AIRecommendation.create({
              userId: authUser.userId,
              subjectId: subjectId || undefined,
              recommendationType: 'weak_topic',
              title: `Practice Weak Topic: ${topic}`,
              description: `Your recent score was ${scorePercentage}%. Review recommended notes and retake a practice quiz.`,
              action: `Practice ${topic}`,
              priority: 'high',
            })
          } else if (scorePercentage >= 85) {
            await Topic.updateOne(
              { userId: authUser.userId, name: topic },
              { $set: { isWeak: false, isCompleted: true } }
            )
          }

          // Update overall performance snapshot
          const allAttempts = await QuizAttempt.find({ userId: authUser.userId })
          const avgScore = allAttempts.reduce((sum, a) => sum + a.scorePercentage, 0) / allAttempts.length

          await Performance.findOneAndUpdate(
            { userId: authUser.userId },
            {
              $set: {
                avgQuizScore: Math.round(avgScore),
              },
              $addToSet: {
                ...(scorePercentage < 65 ? { weakTopics: topic } : { strongTopics: topic }),
              },
            },
            { upsert: true }
          )
        } catch (dbErr) {
          console.warn('Quiz attempt MongoDB save warning:', dbErr)
        }
      }

      return NextResponse.json({ analysis })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Quiz API error:', error)
    return NextResponse.json(
      { error: 'Failed to process quiz request' },
      { status: 500 }
    )
  }
}
