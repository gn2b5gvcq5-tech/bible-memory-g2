export const DISPLAY_WIDTH = 576
export const DISPLAY_HEIGHT = 288

export const CHARS_PER_LINE = 60
export const LINES_PER_PAGE = 9

export const ITEMS_PER_PAGE = 4
export const ROW_HEIGHT = Math.floor(DISPLAY_HEIGHT / ITEMS_PER_PAGE)

export const MAX_LIST_ITEMS = 18
export const SWIPE_COOLDOWN_MS = 300

export type ListPage = {
  labels: string[]
  resolve(clickIdx: number): 'back' | 'prev' | 'next' | number
}

export function listPage(
  itemLabels: string[],
  hasPrev: boolean,
  hasNext: boolean,
): ListPage {
  const labels: string[] = []
  labels.push(hasPrev ? '\u2039 Previous' : '\u2039 Back')
  labels.push(...itemLabels)
  if (hasNext) labels.push('Next \u203a')

  const count = itemLabels.length
  return {
    labels,
    resolve(clickIdx: number): 'back' | 'prev' | 'next' | number {
      if (clickIdx === 0) return hasPrev ? 'prev' : 'back'
      if (hasNext && clickIdx === count + 1) return 'next'
      const itemIdx = clickIdx - 1
      if (itemIdx >= 0 && itemIdx < count) return itemIdx
      return 'back'
    },
  }
}
