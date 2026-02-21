import { OsEventTypeList, type EvenHubEvent } from '@evenrealities/even_hub_sdk'
import { appendEventLog } from '../_shared/log'
import * as navigation from './navigation'
import { state } from './state'
import { getVerses, getPractice } from './memory'
import {
  showMainMenu,
  showVerseList,
  showVerseView,
  showPracticeView,
  showLoading,
  togglePracticeReveal,
  nextVersePage,
  prevVersePage,
  nextPracticePage,
  prevPracticePage,
} from './renderer'
import { MAX_LIST_ITEMS, SWIPE_COOLDOWN_MS, listPage } from './layout'

let lastSwipeTime = 0

function swipeThrottleOk(): boolean {
  const now = Date.now()
  if (now - lastSwipeTime < SWIPE_COOLDOWN_MS) return false
  lastSwipeTime = now
  return true
}

export function resolveEventType(event: EvenHubEvent): OsEventTypeList | undefined {
  const raw =
    event.listEvent?.eventType ??
    event.textEvent?.eventType ??
    event.sysEvent?.eventType ??
    ((event.jsonData ?? {}) as Record<string, unknown>).eventType ??
    ((event.jsonData ?? {}) as Record<string, unknown>).event_type

  if (typeof raw === 'number') {
    switch (raw) {
      case 0:
        return OsEventTypeList.CLICK_EVENT
      case 1:
        return OsEventTypeList.SCROLL_TOP_EVENT
      case 2:
        return OsEventTypeList.SCROLL_BOTTOM_EVENT
      case 3:
        return OsEventTypeList.DOUBLE_CLICK_EVENT
      default:
        return undefined
    }
  }

  if (event.listEvent || event.textEvent || event.sysEvent) return OsEventTypeList.CLICK_EVENT
  return undefined
}

function readListIndex(event: EvenHubEvent): number {
  const le = event.listEvent
  let idx = le?.currentSelectItemIndex
  if (typeof idx !== 'number' || idx < 0) idx = 0
  return idx
}

async function goBack(): Promise<void> {
  navigation.pop()
  const level = navigation.current()

  if (!level || level.kind === 'main-menu') {
    navigation.reset()
    await showMainMenu()
    return
  }

  if (level.kind === 'verse-list') {
    const verses = getVerses()
    await showVerseList(verses, state.verseListPage)
    return
  }

  await showMainMenu()
}

async function handleMainMenuClick(idx: number): Promise<void> {
  const verses = getVerses()

  if (idx === 0) {
    state.practiceMode = false
    if (verses.length === 0) {
      await showLoading('No verses yet.\nAdd verses in the browser.')
      setTimeout(() => void showMainMenu(), 2000)
      return
    }
    navigation.push({ kind: 'verse-list' })
    state.verseListPage = 1
    await showVerseList(verses, 1)
    return
  }

  if (idx === 1) {
    state.practiceMode = true
    if (verses.length === 0) {
      await showLoading('Add verses first.\nUse the browser to add verses.')
      setTimeout(() => void showMainMenu(), 2000)
      return
    }
    navigation.push({ kind: 'verse-list' })
    state.verseListPage = 1
    await showVerseList(verses, 1)
    return
  }
}

async function handleVerseListClick(idx: number): Promise<void> {
  const verses = state.verses
  const page = state.verseListPage
  const start = (page - 1) * MAX_LIST_ITEMS
  const pageVerses = verses.slice(start, start + MAX_LIST_ITEMS)
  const lp = listPage(
    pageVerses.map((v) => v.reference),
    page > 1,
    page < Math.ceil(verses.length / MAX_LIST_ITEMS),
  )

  const action = lp.resolve(idx)

  if (action === 'back') {
    await goBack()
    return
  }

  if (action === 'prev') {
    await showVerseList(verses, page - 1)
    return
  }

  if (action === 'next') {
    await showVerseList(verses, page + 1)
    return
  }

  const actualIndex = start + action
  const verse = verses[actualIndex]
  if (!verse) return

  state.verseIndex = actualIndex

  if (state.practiceMode) {
    const practice = getPractice(verse.reference)
    if (!practice?.blanks) {
      await showLoading(`No practice for ${verse.reference}.\nGenerate in browser first.`)
      setTimeout(() => void showVerseList(verses, state.verseListPage), 2000)
      return
    }
    navigation.push({ kind: 'practice-view' })
    await showPracticeView(verse, practice.blanks)
  } else {
    navigation.push({ kind: 'verse-view' })
    await showVerseView(verse)
  }
}

async function handleVerseViewEvent(eventType: OsEventTypeList | undefined): Promise<void> {
  if (eventType === OsEventTypeList.DOUBLE_CLICK_EVENT) {
    await goBack()
    return
  }

  if (eventType === OsEventTypeList.SCROLL_BOTTOM_EVENT) {
    if (!swipeThrottleOk()) return
    await nextVersePage()
    return
  }

  if (eventType === OsEventTypeList.SCROLL_TOP_EVENT) {
    if (!swipeThrottleOk()) return
    await prevVersePage()
    return
  }
}

async function handlePracticeViewEvent(eventType: OsEventTypeList | undefined): Promise<void> {
  if (eventType === OsEventTypeList.DOUBLE_CLICK_EVENT) {
    await goBack()
    return
  }

  if (eventType === OsEventTypeList.CLICK_EVENT || eventType === undefined) {
    await togglePracticeReveal()
    return
  }

  if (eventType === OsEventTypeList.SCROLL_BOTTOM_EVENT) {
    if (!swipeThrottleOk()) return
    await nextPracticePage()
    return
  }

  if (eventType === OsEventTypeList.SCROLL_TOP_EVENT) {
    if (!swipeThrottleOk()) return
    await prevPracticePage()
    return
  }
}

let processing = false

export function onEvenHubEvent(event: EvenHubEvent): void {
  if (processing) return

  const eventType = resolveEventType(event)
  appendEventLog(`Event: type=${String(eventType)} screen=${state.screen}`)

  let handler: Promise<void> | undefined

  switch (state.screen) {
    case 'main-menu':
      if (eventType === OsEventTypeList.CLICK_EVENT || eventType === undefined) {
        handler = handleMainMenuClick(readListIndex(event))
      }
      break
    case 'verse-list':
      if (eventType === OsEventTypeList.DOUBLE_CLICK_EVENT) {
        handler = goBack()
      } else if (eventType === OsEventTypeList.CLICK_EVENT || eventType === undefined) {
        handler = handleVerseListClick(readListIndex(event))
      }
      break
    case 'verse-view':
      handler = handleVerseViewEvent(eventType)
      break
    case 'practice-view':
      handler = handlePracticeViewEvent(eventType)
      break
    case 'loading':
      break
  }

  if (handler) {
    processing = true
    void handler.finally(() => {
      processing = false
    })
  }
}

export async function showInitialScreen(): Promise<void> {
  navigation.reset()
  navigation.push({ kind: 'main-menu' })
  await showMainMenu()
}
