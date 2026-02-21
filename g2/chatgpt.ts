const API_KEY_KEY = 'bible-memory:api-key'

export function getApiKey(): string {
  try {
    return localStorage.getItem(API_KEY_KEY) ?? ''
  } catch {
    return ''
  }
}

export function setApiKey(key: string): void {
  try {
    if (key) localStorage.setItem(API_KEY_KEY, key)
    else localStorage.removeItem(API_KEY_KEY)
  } catch {
    /* ignore */
  }
}

async function callChatGPT(prompt: string): Promise<string> {
  const apiKey = getApiKey()
  if (!apiKey.trim()) throw new Error('API key not set')

  const res = await fetch('/api/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`ChatGPT API: ${res.status} ${err}`)
  }

  const data = await res.json()
  const content = data.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('Invalid response from ChatGPT')
  return content.trim()
}

export type SuggestedVerse = { reference: string; topic?: string }

export async function suggestVerses(topic: string): Promise<SuggestedVerse[]> {
  const prompt = `Give me 5 Bible verse references about "${topic}" suitable for memorization. Reply ONLY with a JSON array of objects, each with "reference" (e.g. "John 3:16") and "topic" (short label). No other text. Example: [{"reference":"John 3:16","topic":"God's love"}]`
  const text = await callChatGPT(prompt)
  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim()
    const arr = JSON.parse(cleaned)
    if (!Array.isArray(arr)) return []
    return arr
      .filter((x) => x && typeof x.reference === 'string')
      .map((x) => ({ reference: String(x.reference).trim(), topic: x.topic ? String(x.topic) : undefined }))
  } catch {
    return []
  }
}

export async function getVerse(reference: string): Promise<string> {
  const prompt = `Quote the full text of the Bible verse "${reference}". Reply with ONLY the verse text, no commentary, no reference, no quotes.`
  return callChatGPT(prompt)
}

export async function getPracticeVerse(
  reference: string,
  type: 'blanks' | 'first-letters',
): Promise<string> {
  if (type === 'blanks') {
    const prompt = `Give me the Bible verse "${reference}" with every 3rd word replaced by "____" (4 underscores). Reply with ONLY the formatted verse, nothing else.`
    return callChatGPT(prompt)
  }
  const prompt = `Give me the Bible verse "${reference}" as first letters only, each word's first letter separated by spaces. Example for "For God so loved": "F G s l". Reply with ONLY that line, nothing else.`
  return callChatGPT(prompt)
}
