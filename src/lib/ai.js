import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY || '',
  dangerouslyAllowBrowser: true,
})

/**
 * Generates a professional business description using Claude API.
 * Uses streaming for a real-time typing effect.
 *
 * @param {string} businessName
 * @param {string} category
 * @param {string} city
 * @param {string[]} tags
 * @param {function} onChunk - called with each streamed text chunk
 * @returns {Promise<string>} full generated description
 */
export async function generateBusinessDescription(businessName, category, city, tags = [], onChunk) {
  const tagsText = tags.length > 0 ? `Key services/features: ${tags.join(', ')}` : ''

  const prompt = `Write a professional, engaging 2-3 line business description for an Indian local business listed on a directory website.

Business details:
- Name: ${businessName}
- Category: ${category}
- City: ${city || 'India'}
${tagsText}

Requirements:
- Write exactly 2-3 sentences
- Highlight what makes this business valuable to local customers
- Use warm, professional tone suitable for Indian customers
- Include a subtle call-to-action
- Do NOT use bullet points, headings, or formatting
- Do NOT include the business name as a heading
- Write naturally as if describing it to someone searching for this type of business

Output only the description text, nothing else.`

  try {
    const stream = client.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 200,
      thinking: { type: 'adaptive' },
      messages: [{ role: 'user', content: prompt }],
    })

    let fullText = ''

    for await (const event of stream) {
      if (
        event.type === 'content_block_delta' &&
        event.delta.type === 'text_delta'
      ) {
        fullText += event.delta.text
        if (onChunk) onChunk(event.delta.text)
      }
    }

    return fullText.trim()
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      throw new Error('Invalid API key. Please check your Anthropic API key configuration.')
    } else if (error instanceof Anthropic.RateLimitError) {
      throw new Error('Rate limit reached. Please try again in a moment.')
    } else if (error instanceof Anthropic.APIError) {
      throw new Error(`AI service error (${error.status}): ${error.message}`)
    }
    throw new Error('Failed to generate description. Please try again.')
  }
}
