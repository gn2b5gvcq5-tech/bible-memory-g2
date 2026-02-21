import { createBibleMemoryActions } from './main'
import type { AppModule } from '../_shared/app-types'

export const app: AppModule = {
  id: 'bible-memory',
  name: 'Bible Memory',
  pageTitle: 'Settings',
  connectLabel: 'Connect to G2',
  actionLabel: 'Help',
  initialStatus: 'Bible Memory ready',
  createActions: createBibleMemoryActions,
}

export default app
