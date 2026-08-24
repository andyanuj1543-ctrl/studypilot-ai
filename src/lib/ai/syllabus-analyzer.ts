import { generateJSON } from './gemini'

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's SyllabusAnalyzer module.
You extract and organize academic syllabus topics into a clean, hierarchical structure.
You assign realistic difficulty ratings and time estimates based on academic knowledge.`

export interface ExtractedTopic {
  name: string
  unit: string
  level: number
  priority: 'high' | 'medium' | 'low'
  difficulty: 'easy' | 'medium' | 'hard'
  estimatedHours: number
  subtopics?: string[]
}

export async function analyzeSyllabus(
  syllabusText: string,
  subject: string
): Promise<{
  topics: ExtractedTopic[]
  totalEstimatedHours: number
  summary: string
  units: string[]
}> {
  const prompt = `
Analyze this ${subject} syllabus and extract all topics into a structured format:

SYLLABUS:
${syllabusText}

Extract every topic and subtopic. Assign:
- Priority: high (frequently tested, core concepts), medium, low
- Difficulty: easy/medium/hard based on typical student experience
- Estimated hours: realistic time to learn the topic thoroughly

{
  "topics": [
    {
      "name": "Binary Trees",
      "unit": "Data Structures",
      "level": 2,
      "priority": "high",
      "difficulty": "hard",
      "estimatedHours": 6,
      "subtopics": ["Traversals", "BST", "AVL Trees", "Red-Black Trees"]
    }
  ],
  "totalEstimatedHours": 80,
  "summary": "Brief overview of scope and key areas",
  "units": ["Unit 1 Name", "Unit 2 Name"]
}`

  return generateJSON(prompt, SYSTEM_INSTRUCTION)
}

export async function extractTopicsFromText(text: string): Promise<string[]> {
  const prompt = `
Extract all academic topics and subjects mentioned in this text.
Return as a simple JSON list.

TEXT:
${text}

{"topics": ["topic1", "topic2", "topic3"]}`

  const result = await generateJSON<{ topics: string[] }>(prompt)
  return result.topics
}

export async function suggestSyllabus(
  subject: string,
  preparationLevel: 'beginner' | 'intermediate' | 'advanced',
  examType?: string
): Promise<ExtractedTopic[]> {
  const prompt = `
Suggest a comprehensive standard syllabus for:
- Subject: ${subject}
- Level: ${preparationLevel}
- Exam Type: ${examType || 'general'}

List the most important topics that are typically covered in this subject.

{
  "topics": [
    {
      "name": "topic",
      "unit": "unit",
      "level": 2,
      "priority": "high",
      "difficulty": "medium",
      "estimatedHours": 4,
      "subtopics": ["subtopic1", "subtopic2"]
    }
  ]
}`

  const result = await generateJSON<{ topics: ExtractedTopic[] }>(prompt, SYSTEM_INSTRUCTION)
  return result.topics
}
