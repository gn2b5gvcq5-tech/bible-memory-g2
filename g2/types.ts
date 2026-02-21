export type SavedVerse = {
  reference: string
  text: string
  addedAt: number
}

export type Screen =
  | 'main-menu'
  | 'verse-list'
  | 'verse-view'
  | 'practice-view'
  | 'loading'

export type SuggestedVerse = {
  reference: string
  topic?: string
}
