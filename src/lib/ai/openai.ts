import OpenAI from 'openai'

const apiKey = process.env.OPENAI_API_KEY
const isValidKey = apiKey && apiKey !== 'your_openai_api_key' && !apiKey.includes('placeholder')

export const openai = new OpenAI({
  apiKey: apiKey || 'dummy-key-for-init',
})

export async function generateOpenAIText(prompt: string, systemInstruction?: string): Promise<string> {
  if (isValidKey) {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemInstruction || 'You are StudyPilot AI, an intelligent personal study agent.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
      })
      return completion.choices[0]?.message?.content || ''
    } catch (err) {
      console.warn('OpenAI text generation failed, falling back to Gemini/Mock:', err)
    }
  }
  return ''
}

export async function generateOpenAIEmbedding(text: string): Promise<number[]> {
  if (isValidKey) {
    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: text,
      })
      return response.data[0]?.embedding || []
    } catch (err) {
      console.warn('OpenAI embedding generation failed:', err)
    }
  }
  // Return pseudo-embedding fallback array of dimension 1536
  return new Array(1536).fill(0).map((_, i) => Math.sin(i + text.length))
}
