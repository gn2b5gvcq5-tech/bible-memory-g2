import type { EvenAppBridge } from '@evenrealities/even_hub_sdk'
import type { SavedVerse, Screen } from './types'

export type State = {
  screen: Screen
  startupRendered: boolean
  verses: SavedVerse[]
  verseIndex: number
  verseListPage: number
  versePages: string[]
  pageIndex: number
  practiceText: string
  practicePages: string[]
  practicePageIndex: number
  practiceRevealed: boolean
  practiceMode: boolean
}

export const state: State = {
  screen: 'main-menu',
  startupRendered: false,
  verses: [],
  verseIndex: 0,
  verseListPage: 1,
  versePages: [],
  pageIndex: 0,
  practiceText: '',
  practicePages: [],
  practicePageIndex: 0,
  practiceRevealed: false,
  practiceMode: false,
}

export let bridge: EvenAppBridge | null = null

export function setBridge(b: EvenAppBridge): void {
  bridge = b
}
