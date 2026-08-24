import { generateOpenAIEmbedding } from './openai'

export interface DocumentChunkData {
  id?: string
  sourceId: string
  subjectId: string
  userId: string
  chunkIndex: number
  content: string
  embedding?: number[]
}

/**
 * Splits document text into overlapping semantically manageable chunks
 */
export function chunkText(text: string, chunkSize = 500, overlap = 100): string[] {
  if (!text || text.trim().length === 0) return []

  const paragraphs = text.split(/\n\s*\n/)
  const chunks: string[] = []
  let currentChunk = ''

  for (const para of paragraphs) {
    if ((currentChunk + '\n' + para).length <= chunkSize) {
      currentChunk += (currentChunk ? '\n\n' : '') + para
    } else {
      if (currentChunk) chunks.push(currentChunk.trim())
      
      // If single paragraph is longer than chunkSize, split by words
      if (para.length > chunkSize) {
        const words = para.split(/\s+/)
        let subChunk = ''
        for (const word of words) {
          if ((subChunk + ' ' + word).length <= chunkSize) {
            subChunk += (subChunk ? ' ' : '') + word
          } else {
            chunks.push(subChunk.trim())
            subChunk = word
          }
        }
        if (subChunk) currentChunk = subChunk
      } else {
        currentChunk = para
      }
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim())
  }

  return chunks.filter(c => c.length > 20)
}

/**
 * Processes document content into embedded vector chunks for RAG search
 */
export async function processDocumentForRAG(
  sourceId: string,
  subjectId: string,
  userId: string,
  rawText: string
): Promise<DocumentChunkData[]> {
  const textChunks = chunkText(rawText)

  const chunkDataPromises = textChunks.map(async (content, index) => {
    const embedding = await generateOpenAIEmbedding(content)
    return {
      sourceId,
      subjectId,
      userId,
      chunkIndex: index,
      content,
      embedding,
    }
  })

  return Promise.all(chunkDataPromises)
}

/**
 * Simple cosine similarity for in-memory or fallback vector matching
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA.length || !vecB.length || vecA.length !== vecB.length) return 0
  let dotProduct = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i]
    normA += vecA[i] * vecA[i]
    normB += vecB[i] * vecB[i]
  }
  if (normA === 0 || normB === 0) return 0
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
}

/**
 * Searches and retrieves top relevant content chunks for a user query
 */
export async function retrieveRelevantContext(
  chunks: DocumentChunkData[],
  query: string,
  topK = 3
): Promise<string[]> {
  if (!chunks || chunks.length === 0) return []

  const queryEmbedding = await generateOpenAIEmbedding(query)

  const scored = chunks.map(chunk => {
    let score = 0
    if (chunk.embedding && chunk.embedding.length > 0 && queryEmbedding.length > 0) {
      score = cosineSimilarity(queryEmbedding, chunk.embedding)
    } else {
      // Keyword match fallback score
      const queryTerms = query.toLowerCase().split(/\s+/).filter(t => t.length > 3)
      const contentLower = chunk.content.toLowerCase()
      score = queryTerms.reduce((acc, term) => acc + (contentLower.includes(term) ? 1 : 0), 0)
    }
    return { chunk, score }
  })

  scored.sort((a, b) => b.score - a.score)

  return scored.slice(0, topK).map(s => s.chunk.content)
}
