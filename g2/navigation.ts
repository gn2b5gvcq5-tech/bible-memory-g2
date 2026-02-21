export type MenuLevel =
  | { kind: 'main-menu' }
  | { kind: 'verse-list' }
  | { kind: 'verse-view' }
  | { kind: 'practice-view' }

const stack: MenuLevel[] = []

export function push(level: MenuLevel): void {
  stack.push(level)
}

export function pop(): MenuLevel | undefined {
  stack.pop()
  return current()
}

export function current(): MenuLevel | undefined {
  return stack[stack.length - 1]
}

export function reset(): void {
  stack.length = 0
}
