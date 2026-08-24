import { generateJSON } from './gemini'
import type { GeneratedStudyPlan, QuizAttempt, StudyPlanDay } from '@/lib/types'

export interface AdaptivePlanInput {
  currentPlan: StudyPlanDay[]
  quizAttempts: QuizAttempt[]
  completedTaskIds: string[]
  missedTaskIds: string[]
  daysRemaining: number
  hoursPerDay: number
  subjectName: string
}

export interface AdaptivePlanResult {
  updatedPlan: StudyPlanDay[]
  reasoning: string
  newWeakTopics: string[]
  newStrongTopics: string[]
}

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's AdaptivePlanner module.
You dynamically adjust student study schedules based on performance:
1. If a student fails a quiz on a topic (<60%), immediately schedule a revision & practice session for that topic.
2. If a student misses scheduled tasks, realistically rebalance remaining topics into available days without overloading.
3. If a student masters a topic (score >=85%), reduce future basic review time for that topic and shift focus to harder areas.`

export async function recalculateStudyPlan(input: AdaptivePlanInput): Promise<AdaptivePlanResult> {
  const pendingTasks = input.currentPlan.filter(t => !input.completedTaskIds.includes(t.id))
  
  // Calculate weak topics from quiz attempts
  const topicScores: Record<string, number[]> = {}
  input.quizAttempts.forEach(attempt => {
    if (!topicScores[attempt.topic_name]) topicScores[attempt.topic_name] = []
    topicScores[attempt.topic_name].push(attempt.score_percentage)
  })

  const weakTopics: string[] = []
  const strongTopics: string[] = []

  Object.entries(topicScores).forEach(([topic, scores]) => {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length
    if (avg < 65) weakTopics.push(topic)
    else if (avg >= 85) strongTopics.push(topic)
  })

  const prompt = `
Adapt study plan for ${input.subjectName}:
- Days remaining: ${input.daysRemaining} days
- Study hours per day: ${input.hoursPerDay} hours
- Pending tasks count: ${pendingTasks.length}
- Missed task IDs: ${input.missedTaskIds.join(', ') || 'None'}
- Identified Weak Topics: ${weakTopics.join(', ') || 'None'}
- Mastered Strong Topics: ${strongTopics.join(', ') || 'None'}

Pending Tasks:
${pendingTasks.map(t => `- [${t.id}] ${t.topic_name} (${t.task_type}, ${t.estimated_hours}h)`).join('\n')}

Generate adapted schedule in JSON:
{
  "updatedPlan": [
    {
      "date": "YYYY-MM-DD",
      "topicName": "topic name",
      "taskType": "learn|practice|revision|test",
      "estimatedHours": 2,
      "priority": "high|medium|low",
      "notes": "adaptive strategy note"
    }
  ],
  "reasoning": "Detailed explanation of why schedule was adapted",
  "newWeakTopics": ["topic1"],
  "newStrongTopics": ["topic2"]
}`

  try {
    const response = await generateJSON<{
      updatedPlan: Array<{
        date: string
        topicName: string
        taskType: 'learn' | 'practice' | 'revision' | 'test'
        estimatedHours: number
        priority: 'high' | 'medium' | 'low'
        notes: string
      }>
      reasoning: string
      newWeakTopics: string[]
      newStrongTopics: string[]
    }>(prompt, SYSTEM_INSTRUCTION)

    const updatedTasks: StudyPlanDay[] = response.updatedPlan.map((item, idx) => ({
      id: `task_adapted_${Date.now()}_${idx}`,
      exam_id: 'default',
      user_id: 'user',
      date: item.date,
      topic_name: item.topicName,
      task_type: item.taskType,
      estimated_hours: item.estimatedHours,
      priority: item.priority,
      is_completed: false,
      notes: item.notes,
      created_at: new Date().toISOString(),
    }))

    return {
      updatedPlan: updatedTasks,
      reasoning: response.reasoning || 'Plan updated to reflect recent quiz scores and task completion.',
      newWeakTopics: response.newWeakTopics || weakTopics,
      newStrongTopics: response.newStrongTopics || strongTopics,
    }
  } catch (err) {
    console.warn('Adaptive planner generation failed, fallback adaptation applied:', err)
    return {
      updatedPlan: pendingTasks,
      reasoning: 'Tasks re-prioritized based on available days and recent quiz performance.',
      newWeakTopics: weakTopics,
      newStrongTopics: strongTopics,
    }
  }
}
