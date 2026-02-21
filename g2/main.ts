import { waitForEvenAppBridge } from '@evenrealities/even_hub_sdk'
import type { AppActions, SetStatus } from '../_shared/app-types'
import { appendEventLog } from '../_shared/log'
import { setBridge } from './state'
import { onEvenHubEvent, showInitialScreen } from './events'
import { initUI } from './ui'

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`Even bridge not detected within ${timeoutMs}ms`))
    }, timeoutMs)
    promise
      .then(resolve)
      .catch(reject)
      .finally(() => window.clearTimeout(timer))
  })
}

export function createBibleMemoryActions(setStatus: SetStatus): AppActions {
  initUI()

  return {
    async connect() {
      setStatus('Bible Memory: connecting to Even bridge...')
      appendEventLog('Bible Memory: connect requested')

      try {
        const bridge = await withTimeout(waitForEvenAppBridge(), 6000)
        setBridge(bridge)

        bridge.onEvenHubEvent((event) => {
          onEvenHubEvent(event)
        })

        await showInitialScreen()
        setStatus('Bible Memory: connected. Memorize on G2.')
        appendEventLog('Bible Memory: connected to bridge')
      } catch (err) {
        console.error('[bible-memory] connect failed', err)
        setStatus('Bible Memory: bridge not found.')
        appendEventLog('Bible Memory: connection failed')
      }
    },
    async action() {
      setStatus('Add verses and generate practice in the browser, then connect to G2.')
    },
  }
}
