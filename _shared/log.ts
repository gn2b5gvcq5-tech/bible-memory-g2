const MAX_ENTRIES = 20

export function appendEventLog(msg: string): void {
  const el = document.getElementById('event-log')
  if (!el) return
  const line = `[${new Date().toLocaleTimeString()}] ${msg}`
  const lines = el.textContent?.split('\n') ?? []
  lines.push(line)
  if (lines.length > MAX_ENTRIES) lines.shift()
  el.textContent = lines.join('\n')
}
