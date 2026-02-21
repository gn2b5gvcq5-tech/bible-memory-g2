import {
  CreateStartUpPageContainer,
  ListContainerProperty,
  ListItemContainerProperty,
  RebuildPageContainer,
  TextContainerProperty,
} from '@evenrealities/even_hub_sdk'
import { appendEventLog } from '../_shared/log'
import {
  DISPLAY_WIDTH,
  DISPLAY_HEIGHT,
  MAX_LIST_ITEMS,
  listPage,
} from './layout'
import { state, bridge } from './state'
import { paginateText } from './paginator'
import type { SavedVerse } from './types'

async function rebuildPage(config: {
  containerTotalNum: number
  textObject?: import('@evenrealities/even_hub_sdk').TextContainerProperty[]
  listObject?: import('@evenrealities/even_hub_sdk').ListContainerProperty[]
}): Promise<void> {
  if (!bridge) return

  if (!state.startupRendered) {
    await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(config))
    state.startupRendered = true
    return
  }

  await bridge.rebuildPageContainer(new RebuildPageContainer(config))
}

function truncate(s: string, maxChars = 55): string {
  const clean = s.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  return clean.slice(0, maxChars - 1) + '\u2026'
}

export async function showMainMenu(): Promise<void> {
  state.screen = 'main-menu'

  const labels = ['My Verses', 'Practice']

  await rebuildPage({
    containerTotalNum: 1,
    listObject: [
      new ListContainerProperty({
        containerID: 1,
        containerName: 'main-menu',
        xPosition: 0,
        yPosition: 0,
        width: DISPLAY_WIDTH,
        height: DISPLAY_HEIGHT,
        borderWidth: 1,
        borderColor: 5,
        borderRdaius: 4,
        paddingLength: 4,
        isEventCapture: 1,
        itemContainer: new ListItemContainerProperty({
          itemCount: labels.length,
          itemWidth: DISPLAY_WIDTH - 10,
          isItemSelectBorderEn: 1,
          itemName: labels,
        }),
      }),
    ],
  })

  appendEventLog('Screen: main menu')
}

export async function showVerseList(verses: SavedVerse[], listPageIndex = 1): Promise<void> {
  state.screen = 'verse-list'
  state.verses = verses
  state.verseListPage = listPageIndex

  const totalPages = Math.ceil(verses.length / MAX_LIST_ITEMS) || 1
  const page = Math.min(listPageIndex, totalPages)
  const start = (page - 1) * MAX_LIST_ITEMS
  const pageVerses = verses.slice(start, start + MAX_LIST_ITEMS)
  const itemLabels = pageVerses.map((v) => truncate(`${v.reference}`))

  const lp = listPage(itemLabels, page > 1, page < totalPages)

  await rebuildPage({
    containerTotalNum: 1,
    listObject: [
      new ListContainerProperty({
        containerID: 1,
        containerName: 'verse-list',
        xPosition: 0,
        yPosition: 0,
        width: DISPLAY_WIDTH,
        height: DISPLAY_HEIGHT,
        borderWidth: 1,
        borderColor: 5,
        borderRdaius: 4,
        paddingLength: 4,
        isEventCapture: 1,
        itemContainer: new ListItemContainerProperty({
          itemCount: lp.labels.length,
          itemWidth: DISPLAY_WIDTH - 10,
          isItemSelectBorderEn: 1,
          itemName: lp.labels,
        }),
      }),
    ],
  })

  appendEventLog(`Screen: verse list (page ${page}/${totalPages})`)
}

export async function showVerseView(verse: SavedVerse): Promise<void> {
  state.screen = 'verse-view'
  state.versePages = paginateText(`${verse.reference}\n\n${verse.text}`)
  state.pageIndex = 0

  await renderVersePage()
}

async function renderVersePage(): Promise<void> {
  if (!bridge) return

  const pages = state.versePages
  const page = pages[state.pageIndex] ?? '(empty)'
  const total = pages.length
  const footer = total > 1 ? `\n${state.pageIndex + 1}/${total}` : ''

  await rebuildPage({
    containerTotalNum: 1,
    textObject: [
      new TextContainerProperty({
        containerID: 1,
        containerName: 'verse-view',
        xPosition: 0,
        yPosition: 0,
        width: DISPLAY_WIDTH,
        height: DISPLAY_HEIGHT,
        borderWidth: 1,
        borderColor: 5,
        borderRdaius: 4,
        paddingLength: 6,
        content: page + footer,
        isEventCapture: 1,
      }),
    ],
  })

  appendEventLog(`Verse view: page ${state.pageIndex + 1}/${total}`)
}

export async function showPracticeView(verse: SavedVerse, practiceText: string): Promise<void> {
  state.screen = 'practice-view'
  state.practiceText = practiceText
  state.practicePages = paginateText(practiceText)
  state.practicePageIndex = 0
  state.practiceRevealed = false

  await renderPracticePage()
}

async function renderPracticePage(): Promise<void> {
  if (!bridge) return

  const verse = state.verses[state.verseIndex]
  const header = state.practiceRevealed ? '[Full verse]' : '[Practice – tap to reveal]'

  let page: string
  let total: number
  let idx: number

  if (state.practiceRevealed && verse) {
    const fullPages = paginateText(`${verse.reference}\n\n${verse.text}`)
    idx = state.practicePageIndex
    page = fullPages[idx] ?? '(empty)'
    total = fullPages.length
  } else {
    const pages = state.practicePages
    idx = state.practicePageIndex
    page = pages[idx] ?? '(empty)'
    total = pages.length
  }

  const footer = total > 1 ? `\n${idx + 1}/${total}` : ''
  const displayContent = `${header}\n\n${page}${footer}`

  await rebuildPage({
    containerTotalNum: 1,
    textObject: [
      new TextContainerProperty({
        containerID: 1,
        containerName: 'practice-view',
        xPosition: 0,
        yPosition: 0,
        width: DISPLAY_WIDTH,
        height: DISPLAY_HEIGHT,
        borderWidth: 1,
        borderColor: 5,
        borderRdaius: 4,
        paddingLength: 6,
        content: displayContent,
        isEventCapture: 1,
      }),
    ],
  })
}

export async function togglePracticeReveal(): Promise<void> {
  state.practiceRevealed = !state.practiceRevealed
  await renderPracticePage()
}

export async function nextVersePage(): Promise<void> {
  if (state.pageIndex < state.versePages.length - 1) {
    state.pageIndex++
    await renderVersePage()
  }
}

export async function prevVersePage(): Promise<void> {
  if (state.pageIndex > 0) {
    state.pageIndex--
    await renderVersePage()
  }
}

export async function nextPracticePage(): Promise<void> {
  if (state.practicePageIndex < state.practicePages.length - 1) {
    state.practicePageIndex++
    await renderPracticePage()
  }
}

export async function prevPracticePage(): Promise<void> {
  if (state.practicePageIndex > 0) {
    state.practicePageIndex--
    await renderPracticePage()
  }
}

export async function showLoading(message: string): Promise<void> {
  state.screen = 'loading'

  await rebuildPage({
    containerTotalNum: 1,
    textObject: [
      new TextContainerProperty({
        containerID: 1,
        containerName: 'loading',
        content: message,
        xPosition: 0,
        yPosition: 0,
        width: DISPLAY_WIDTH,
        height: DISPLAY_HEIGHT,
        isEventCapture: 0,
        paddingLength: 4,
      }),
    ],
  })
}
