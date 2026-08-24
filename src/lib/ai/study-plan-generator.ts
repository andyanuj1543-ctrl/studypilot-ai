import { generateJSON } from './gemini'
import type { StudyPlanGenerationInput, GeneratedStudyPlan } from '@/lib/types'

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's StudyPlanGenerator module. 
You create highly personalized, structured day-by-day study plans.

Your planning principles:
1. Prioritize weak/difficult topics in the first 60% of the timeline
2. Schedule easier/familiar topics when energy is lower (late in sequence)
3. Allocate 15-20% of remaining days for revision
4. Reserve the last 5-10% for mock tests/practice papers
5. Never exceed the daily study hours limit
6. Include specific study tips for each day
7. Provide clear reasoning for topic prioritization`

export async function generateStudyPlan(input: StudyPlanGenerationInput): Promise<GeneratedStudyPlan> {
  const today = new Date()
  const examDate = new Date(input.examDate)
  const daysAvailable = Math.max(1, Math.floor((examDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)))
  const totalHours = daysAvailable * input.studyHoursPerDay
  const todayStr = today.toISOString().split('T')[0]

  const prompt = `
Create a comprehensive day-by-day study plan:

STUDENT DETAILS:
- Subject: ${input.subject}
- Exam Date: ${input.examDate}
- Today: ${todayStr}
- Days Available: ${daysAvailable} days
- Study Hours/Day: ${input.studyHoursPerDay} hours  
- Total Study Hours: ${totalHours} hours
- Current Level: ${input.preparationLevel}
- Syllabus/Topics: ${input.syllabus}
${input.weakTopics?.length ? `- Weak Topics (HIGH PRIORITY): ${input.weakTopics.join(', ')}` : ''}
${input.strongTopics?.length ? `- Strong Topics (less time needed): ${input.strongTopics.join(', ')}` : ''}

REQUIREMENTS:
- Create a plan for exactly ${Math.min(daysAvailable, 60)} days (or all ${daysAvailable} days if fewer)
- Each day has exactly ${input.studyHoursPerDay} study hours
- Mix task types: learn (new content), practice (exercises), revision (review), test (mock tests)
- Last 10% of days: revision focus
- Last 5% of days: test/mock exams

Output this exact JSON structure:
{
  "overview": "2-3 sentence strategy summary",
  "totalDays": ${daysAvailable},
  "topics": [
    {
      "name": "topic name",
      "unit": "unit/chapter",
      "priority": "high",
      "difficulty": "hard",
      "estimatedHours": 4,
      "reason": "why this priority level"
    }
  ],
  "dailyPlan": [
    {
      "date": "${todayStr}",
      "topicName": "Arrays and Pointers",
      "taskType": "learn",
      "estimatedHours": ${input.studyHoursPerDay},
      "priority": "high",
      "notes": "Focus on pointer arithmetic. Solve 10 array problems on LeetCode."
    }
  ],
  "recommendations": ["tip1", "tip2", "tip3", "tip4", "tip5"]
}

Generate the full daily plan with specific topics per day.`

  return generateJSON<GeneratedStudyPlan>(prompt, SYSTEM_INSTRUCTION)
}

export async function adaptStudyPlan(
  missedTasks: string[],
  remainingTopics: string[],
  daysLeft: number,
  hoursPerDay: number
): Promise<{ rescheduledPlan: GeneratedStudyPlan['dailyPlan']; reasoning: string }> {
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  const prompt = `
Adapt a study plan after missed tasks:

SITUATION:
- Missed Tasks: ${missedTasks.join(', ')}
- Remaining Topics: ${remainingTopics.join(', ')}
- Days Left: ${daysLeft}
- Hours/Day: ${hoursPerDay}
- Starting from: ${todayStr}

Create a realistic adjusted schedule. Combine or compress topics if needed.

{
  "rescheduledPlan": [
    {
      "date": "YYYY-MM-DD",
      "topicName": "topic",
      "taskType": "learn|practice|revision|test",
      "estimatedHours": ${hoursPerDay},
      "priority": "high|medium|low",
      "notes": "adjustment note"
    }
  ],
  "reasoning": "How the plan was adapted and what trade-offs were made"
}`

  return generateJSON(prompt, SYSTEM_INSTRUCTION)
}
