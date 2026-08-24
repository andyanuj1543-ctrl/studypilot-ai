import { generateJSON, generateText } from './gemini'
import type { CustomUnit, CustomTopicItem, SourceType } from '@/lib/types'

const SYSTEM_INSTRUCTION = `You are StudyPilot AI's ContentIngestion Engine.
You process uploaded study material (PPTs, PDFs, DOCs, Pasted Text, Notes, Websites) to extract:
1. Subject structure: Units / Modules
2. Topics and Subtopics
3. Difficulty ratings (easy/medium/hard)
4. Priorities (high/medium/low based on exam importance)
5. Estimated study hours

You always produce a clean, structured syllabus hierarchy from the user's primary source material.`

export interface IngestionInput {
  subjectName: string
  sources: Array<{ name: string; type: SourceType; content: string }>
}

export interface IngestionResult {
  units: Array<{
    name: string
    topics: Array<{
      name: string
      priority: 'high' | 'medium' | 'low'
      difficulty: 'easy' | 'medium' | 'hard'
      estimatedHours: number
      subtopics: string[]
    }>
  }>
  summary: string
  detectedConcepts: string[]
  totalEstimatedHours: number
}

export async function ingestContent(input: IngestionInput): Promise<IngestionResult> {
  const combinedContent = input.sources
    .map(s => `--- SOURCE: ${s.name} (${s.type.toUpperCase()}) ---\n${s.content}`)
    .join('\n\n')

  const prompt = `
Analyze the following study material for the custom subject "${input.subjectName}":

${combinedContent.slice(0, 12000)}

Identify the main Units/Modules and all Topics/Subtopics covered in this material.

Respond ONLY in this exact JSON structure:
{
  "summary": "2-3 sentence overview of the study material scope",
  "detectedConcepts": ["concept1", "concept2", "concept3"],
  "totalEstimatedHours": 35,
  "units": [
    {
      "name": "Unit 1: Computer Organization",
      "topics": [
        {
          "name": "CPU Architecture & Registers",
          "priority": "high",
          "difficulty": "medium",
          "estimatedHours": 3,
          "subtopics": ["PC, MAR, MDR", "Fetch-Execute Cycle", "ALU Flags"]
        }
      ]
    }
  ]
}

Ensure all units and topics reflect the actual uploaded material.`

  return generateJSON<IngestionResult>(prompt, SYSTEM_INSTRUCTION)
}

export async function performWebSearchExpansion(
  subjectName: string,
  topicName: string,
  userQuery: string
): Promise<{ title: string; content: string; sourceUrl: string }> {
  const prompt = `
Generate concise, authoritative reference material for the topic "${topicName}" in "${subjectName}" to answer the query: "${userQuery}".

Respond in JSON format:
{
  "title": "Reference Material: ${topicName}",
  "content": "Detailed educational explanation of ${topicName} covering core principles, step-by-step breakdown, and key exam concepts...",
  "sourceUrl": "https://en.wikipedia.org/wiki/${encodeURIComponent(topicName)}"
}`

  return generateJSON(prompt, SYSTEM_INSTRUCTION)
}
