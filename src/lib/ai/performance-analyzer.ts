import { generateJSON } from './gemini'
import type { QuizAttempt } from '@/lib/types'

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's PerformanceAnalyzer module.
You analyze student study data to identify patterns, knowledge gaps, and strengths.
You provide honest, actionable insights that help students improve efficiently.`

export async function analyzePerformance(
  quizAttempts: QuizAttempt[],
  studiedTopics: string[],
  totalHoursStudied: number,
  examDate: string
): Promise<{
  weakTopics: string[]
  strongTopics: string[]
  overallProgress: number
  studyConsistency: 'excellent' | 'good' | 'needs_improvement'
  focusAreas: string[]
  insights: string[]
}> {
  const avgScore = quizAttempts.length
    ? quizAttempts.reduce((sum, a) => sum + a.score_percentage, 0) / quizAttempts.length
    : 0

  const daysLeft = Math.max(0, Math.floor(
    (new Date(examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  ))

  // Find topics with consistently low scores
  const topicScores = new Map<string, number[]>()
  quizAttempts.forEach(attempt => {
    const scores = topicScores.get(attempt.topic_name) || []
    scores.push(attempt.score_percentage)
    topicScores.set(attempt.topic_name, scores)
  })

  const weakTopicsList = Array.from(topicScores.entries())
    .filter(([, scores]) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length
      return avg < 60
    })
    .map(([topic]) => topic)

  const prompt = `
Analyze student performance data:

STUDY DATA:
- Topics studied: ${studiedTopics.join(', ') || 'None yet'}
- Total hours studied: ${totalHoursStudied}h
- Quizzes taken: ${quizAttempts.length}
- Average quiz score: ${avgScore.toFixed(1)}%
- Days until exam: ${daysLeft}
- Identified weak topics (low quiz scores): ${weakTopicsList.join(', ') || 'None identified'}

QUIZ BREAKDOWN BY TOPIC:
${Array.from(topicScores.entries())
  .map(([topic, scores]) => {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length
    return `- ${topic}: ${avg.toFixed(0)}% avg (${scores.length} attempts)`
  }).join('\n') || '- No quizzes taken yet'}

{
  "weakTopics": ["topic1", "topic2"],
  "strongTopics": ["topic1", "topic2"],
  "overallProgress": 65,
  "studyConsistency": "good",
  "focusAreas": ["area needing most attention"],
  "insights": ["specific insight 1", "specific insight 2", "specific insight 3"]
}`

  return generateJSON(prompt, SYSTEM_INSTRUCTION)
}

export async function calculateAdaptiveScore(
  recentScores: number[],
  topicDifficulty: 'easy' | 'medium' | 'hard'
): Promise<{ adjustedScore: number; mastered: boolean; needsMorePractice: boolean }> {
  if (recentScores.length === 0) return { adjustedScore: 0, mastered: false, needsMorePractice: true }
  
  const avg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length
  const difficultyBonus = { easy: 0, medium: 5, hard: 10 }[topicDifficulty]
  const adjustedScore = Math.min(100, avg + difficultyBonus)
  
  return {
    adjustedScore,
    mastered: adjustedScore >= 80 && recentScores.length >= 2,
    needsMorePractice: adjustedScore < 60 || recentScores.length < 2
  }
}
