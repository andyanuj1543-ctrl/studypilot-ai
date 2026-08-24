import { generateJSON } from './gemini'
import type { QuizQuestion } from '@/lib/types'

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's QuizGenerator module.
You create high-quality, pedagogically sound quiz questions that:
1. Test genuine understanding, not just memorization
2. Have clear, unambiguous wording
3. Include detailed, educational explanations
4. Cover different cognitive levels (recall, application, analysis)
5. Are calibrated to the specified difficulty level`

export interface QuizGenerationInput {
  subject: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
  numQuestions: number
  questionTypes?: ('mcq' | 'true_false')[]
}

export async function generateQuiz(input: QuizGenerationInput): Promise<QuizQuestion[]> {
  const types = input.questionTypes || ['mcq', 'true_false']

  const prompt = `
Generate ${input.numQuestions} quiz questions:

SUBJECT: ${input.subject}
TOPIC: ${input.topic}
DIFFICULTY: ${input.difficulty}
TYPES: ${types.join(', ')}

MCQ format: 4 options labeled "A. ...", "B. ...", "C. ...", "D. ..."
True/False format: options ["True", "False"]

{
  "questions": [
    {
      "question_text": "Question text here",
      "question_type": "mcq",
      "options": ["A. option1", "B. option2", "C. option3", "D. option4"],
      "correct_answer": "A. option1",
      "explanation": "Detailed explanation of why this answer is correct and why others are wrong",
      "difficulty": "${input.difficulty}"
    }
  ]
}

Create ${input.numQuestions} diverse, high-quality questions about ${input.topic} at ${input.difficulty} level.
Cover different aspects and subtopics. Make the questions genuinely test understanding.`

  const result = await generateJSON<{ questions: Omit<QuizQuestion, 'id'>[] }>(prompt, SYSTEM_INSTRUCTION)

  return result.questions.map((q, i) => ({
    ...q,
    id: `q_${Date.now()}_${i}`,
  }))
}

export async function analyzeQuizResults(
  questions: QuizQuestion[],
  topic: string,
  subject: string
): Promise<{
  weakConcepts: string[]
  strongConcepts: string[]
  recommendations: string[]
  nextSteps: string
}> {
  const wrongAnswers = questions.filter(q => !q.is_correct)
  const correctAnswers = questions.filter(q => q.is_correct)
  const scorePercent = Math.round((correctAnswers.length / questions.length) * 100)

  const prompt = `
Analyze quiz performance for ${subject} — ${topic}:

RESULTS:
- Total: ${questions.length} | Correct: ${correctAnswers.length} | Wrong: ${wrongAnswers.length}
- Score: ${scorePercent}%

WRONG ANSWERS:
${wrongAnswers.map(q => `Q: ${q.question_text}\n  Student: ${q.user_answer}\n  Correct: ${q.correct_answer}`).join('\n')}

CORRECT ANSWERS:
${correctAnswers.map(q => `✓ ${q.question_text}`).join('\n')}

{
  "weakConcepts": ["specific concept 1", "specific concept 2"],
  "strongConcepts": ["concept 1", "concept 2"],
  "recommendations": ["Actionable recommendation 1", "Recommendation 2", "Recommendation 3"],
  "nextSteps": "What to study next based on this performance (2-3 sentences)"
}`

  return generateJSON(prompt, SYSTEM_INSTRUCTION)
}

export async function generatePracticeQuestions(
  topic: string,
  subject: string,
  weakConcepts: string[]
): Promise<QuizQuestion[]> {
  const prompt = `
Generate 5 targeted practice questions for weak areas:

SUBJECT: ${subject}
TOPIC: ${topic}
WEAK CONCEPTS TO TARGET: ${weakConcepts.join(', ')}

Create questions specifically targeting these weak concepts.

{
  "questions": [
    {
      "question_text": "Question",
      "question_type": "mcq",
      "options": ["A. opt1", "B. opt2", "C. opt3", "D. opt4"],
      "correct_answer": "A. opt1",
      "explanation": "Explanation",
      "difficulty": "medium"
    }
  ]
}`

  const result = await generateJSON<{ questions: Omit<QuizQuestion, 'id'>[] }>(prompt, SYSTEM_INSTRUCTION)
  return result.questions.map((q, i) => ({ ...q, id: `pq_${Date.now()}_${i}` }))
}
