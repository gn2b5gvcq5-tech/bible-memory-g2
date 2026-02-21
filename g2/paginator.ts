import { CHARS_PER_LINE, LINES_PER_PAGE } from './layout'

export function paginateText(
  text: string,
  maxChars = CHARS_PER_LINE,
  maxLines = LINES_PER_PAGE,
): string[] {
  if (!text || text.trim().length === 0) return ['(empty)']

  const wrappedLines = wordWrap(text, maxChars)

  const pages: string[] = []
  for (let i = 0; i < wrappedLines.length; i += maxLines) {
    const pageLines = wrappedLines.slice(i, i + maxLines)
    const page = pageLines.join('\n').trimEnd()
    if (page.length > 0) pages.push(page)
  }

  return pages.length > 0 ? pages : ['(empty)']
}

function wordWrap(text: string, maxChars: number): string[] {
  const lines: string[] = []
  const paragraphs = text.split('\n')

  for (const para of paragraphs) {
    const trimmed = para.trimEnd()
    if (trimmed.length === 0) {
      lines.push('')
      continue
    }
    wrapParagraph(trimmed, maxChars, lines)
  }

  return lines
}

function wrapParagraph(text: string, maxChars: number, lines: string[]): void {
  const words = text.split(/( +)/)
  let currentLine = ''

  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    if (word.length === 0) continue

    if (/^ +$/.test(word)) {
      if (currentLine.length > 0) currentLine += word
      continue
    }

    const testLine = currentLine.length > 0 ? currentLine + word : word

    if (testLine.length <= maxChars) {
      currentLine = testLine
      continue
    }

    if (currentLine.trimEnd().length > 0) {
      lines.push(currentLine.trimEnd())
    }

    if (word.length > maxChars) {
      let rest = word
      while (rest.length > maxChars) {
        lines.push(rest.slice(0, maxChars - 1) + '-')
        rest = rest.slice(maxChars - 1)
      }
      currentLine = rest
    } else {
      currentLine = word
    }
  }

  if (currentLine.trimEnd().length > 0) {
    lines.push(currentLine.trimEnd())
  }
}
