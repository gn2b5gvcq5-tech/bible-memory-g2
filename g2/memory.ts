import type { SavedVerse } from './types'

const VERSES_KEY = 'bible-memory:verses'
const PRACTICE_KEY = 'bible-memory:practice'

export function getVerses(): SavedVerse[] {
  try {
    const raw = localStorage.getItem(VERSES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function addVerse(verse: SavedVerse): void {
  const verses = getVerses()
  if (verses.some((v) => v.reference === verse.reference)) return
  verses.unshift({ ...verse, addedAt: Date.now() })
  localStorage.setItem(VERSES_KEY, JSON.stringify(verses))
}

export function removeVerse(reference: string): void {
  const verses = getVerses().filter((v) => v.reference !== reference)
  localStorage.setItem(VERSES_KEY, JSON.stringify(verses))
}

export type PracticeData = {
  blanks: string
  firstLetters: string
}

export function getPractice(reference: string): PracticeData | null {
  try {
    const raw = localStorage.getItem(PRACTICE_KEY)
    if (!raw) return null
    const cache: Record<string, PracticeData> = JSON.parse(raw)
    return cache[reference] ?? null
  } catch {
    return null
  }
}

export function setPractice(reference: string, data: PracticeData): void {
  try {
    const raw = localStorage.getItem(PRACTICE_KEY)
    const cache: Record<string, PracticeData> = raw ? JSON.parse(raw) : {}
    cache[reference] = data
    localStorage.setItem(PRACTICE_KEY, JSON.stringify(cache))
  } catch {
    /* ignore */
  }
}
