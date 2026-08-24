import { generateText, generateJSON } from './gemini'
import type { PerformanceSnapshot, StudyPlanDay } from '@/lib/types'

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's RecommendationEngine.
You provide specific, actionable, immediately executable study recommendations.
Consider: current time, exam urgency, weak areas, and available time.
Always be encouraging but realistic.`

export async function getWhatToStudyNow(
  performance: PerformanceSnapshot,
  todaysTasks: StudyPlanDay[],
  currentTime: string,
  examDate: string
): Promise<{
  recommendation: string
  topic: string
  taskType: string
  estimatedMinutes: number
  reasoning: string
}> {
  const daysLeft = Math.max(0, Math.floor(
    (new Date(examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  ))

  const pendingTasks = todaysTasks.filter(t => !t.is_completed)
  const completedToday = todaysTasks.filter(t => t.is_completed).length

  const prompt = `
What should this student study RIGHT NOW?

CONTEXT:
- Current time: ${currentTime}
- Days until exam: ${daysLeft}
- Overall progress: ${performance.overall_progress || 0}%
- Current streak: ${performance.current_streak || 0} days
- Total hours studied: ${performance.total_hours_studied || 0}h
- Average quiz score: ${performance.avg_quiz_score || 0}%

WEAK TOPICS (highest priority): ${(performance.weak_topics || []).join(', ') || 'None identified yet'}
STRONG TOPICS (lower priority): ${(performance.strong_topics || []).join(', ') || 'None identified yet'}

TODAY'S PLAN:
- Completed today: ${completedToday}/${todaysTasks.length} tasks
- Pending tasks: ${pendingTasks.map(t => `${t.topic_name} (${t.task_type}, ${t.estimated_hours}h)`).join(', ') || 'No tasks planned'}

Recommend ONE specific study task to do right now.

{
  "recommendation": "Single clear sentence: what exactly to do",
  "topic": "Exact topic name",
  "taskType": "learn|practice|revision|test",
  "estimatedMinutes": 45,
  "reasoning": "2-3 sentences explaining why this is the best use of time right now"
}`

  const text = await generateText(prompt, SYSTEM_INSTRUCTION)
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
  
  try {
    return JSON.parse(cleaned)
  } catch {
    return {
      recommendation: "Focus on your highest priority weak topic for 45 minutes right now.",
      topic: performance.weak_topics?.[0] || "Core Concept Revision",
      taskType: "learn",
      estimatedMinutes: 45,
      reasoning: 'Focus on weak areas for maximum improvement before your exam.'
    }
  }
}

export async function generateAIRecommendations(
  performance: PerformanceSnapshot,
  examDate: string,
  recentQuizScores: number[]
): Promise<Array<{ title: string; description: string; type: string; priority: string }>> {
  const avgScore = recentQuizScores.length
    ? recentQuizScores.reduce((a, b) => a + b, 0) / recentQuizScores.length
    : 0

  const daysLeft = Math.max(0, Math.floor(
    (new Date(examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  ))

  const prompt = `
Generate 4 specific study recommendations for this student:

PERFORMANCE DATA:
- Exam in: ${daysLeft} days
- Progress: ${performance.overall_progress}%
- Topics: ${performance.topics_completed}/${performance.topics_total} complete
- Recent quiz avg: ${avgScore.toFixed(0)}%
- Streak: ${performance.current_streak} days
- Weak topics: ${performance.weak_topics.join(', ') || 'None'}

{
  "recommendations": [
    {
      "title": "Short action title (max 5 words)",
      "description": "Specific, actionable recommendation in 2 sentences",
      "type": "weak_topic|study_now|general|reschedule",
      "priority": "high|medium|low"
    }
  ]
}`

  const result = await generateJSON<{ recommendations: Array<{ title: string; description: string; type: string; priority: string }> }>(
    prompt,
    SYSTEM_INSTRUCTION
  )
  return result.recommendations
}

export async function generateWeeklyInsight(
  hoursStudied: number,
  topicsCompleted: number,
  quizAvg: number,
  streak: number
): Promise<string> {
  const prompt = `
Give a brief, encouraging weekly study insight (2-3 sentences max):
- Hours studied this week: ${hoursStudied}
- Topics completed: ${topicsCompleted}
- Quiz average: ${quizAvg}%
- Current streak: ${streak} days

Be specific, motivating, and mention one concrete thing to improve next week.`

  return generateText(prompt, SYSTEM_INSTRUCTION)
}
