import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Card,
  CardHeader,
  CardContent,
  Text,
  Input,
  Button,
} from '@jappyjan/even-realities-ui'
import { getApiKey, setApiKey } from './chatgpt'
import { suggestVerses, getVerse, getPracticeVerse } from './chatgpt'
import { getVerses, addVerse, removeVerse, getPractice, setPractice } from './memory'
import type { SavedVerse, SuggestedVerse } from './types'

function ApiKeySection() {
  const [key, setKey] = useState(getApiKey())
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setApiKey(key)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <Card style={{ width: '100%' }}>
      <CardHeader>
        <Text variant="title-1">ChatGPT API Key</Text>
        <Text variant="body-2" style={{ color: 'var(--color-tc-2)', marginTop: '4px', display: 'block' }}>
          Required for verse lookup and practice. Keep it secret.
        </Text>
      </CardHeader>
      <CardContent>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <Input
            type="password"
            value={key}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setKey(e.target.value)}
            placeholder="sk-..."
            style={{ flex: 1 }}
          />
          <Button variant="primary" onClick={handleSave}>
            {saved ? 'Saved' : 'Save'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function SuggestSection() {
  const [topic, setTopic] = useState('')
  const [suggestions, setSuggestions] = useState<SuggestedVerse[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [, setTick] = useState(0)

  const handleSuggest = async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError('')
    setSuggestions([])
    try {
      const list = await suggestVerses(topic.trim())
      setSuggestions(list)
      if (list.length === 0) setError('No suggestions returned.')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (ref: string) => {
    setLoading(true)
    setError('')
    try {
      const text = await getVerse(ref)
      addVerse({ reference: ref, text, addedAt: Date.now() })
      setTick((t) => t + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card style={{ width: '100%' }}>
      <CardHeader>
        <Text variant="title-1">Suggest verses</Text>
        <Text variant="body-2" style={{ color: 'var(--color-tc-2)', marginTop: '4px', display: 'block' }}>
          AI suggests verses by topic (e.g. peace, hope, faith).
        </Text>
      </CardHeader>
      <CardContent>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
          <Input
            value={topic}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTopic(e.target.value)}
            placeholder="Topic (e.g. peace)"
            style={{ flex: 1 }}
          />
          <Button variant="primary" onClick={handleSuggest} disabled={loading}>
            {loading ? '...' : 'Suggest'}
          </Button>
        </div>
        {error && (
          <Text variant="body-2" style={{ color: 'var(--color-tc-red, #FF4535)', marginBottom: '8px', display: 'block' }}>
            {error}
          </Text>
        )}
        {suggestions.map((s) => (
          <div
            key={s.reference}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '8px 0',
              borderBottom: '1px solid var(--color-tc-4, #e0e0e0)',
            }}
          >
            <div>
              <Text variant="subtitle">{s.reference}</Text>
              {s.topic && (
                <Text variant="body-2" style={{ color: 'var(--color-tc-2)' }}> {s.topic}</Text>
              )}
            </div>
            <Button variant="primary" size="sm" onClick={() => handleAdd(s.reference)} disabled={loading}>
              Add
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

function AddVerseSection() {
  const [ref, setRef] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [, setTick] = useState(0)

  const handleAdd = async () => {
    if (!ref.trim()) return
    setLoading(true)
    setError('')
    try {
      const text = await getVerse(ref.trim())
      addVerse({ reference: ref.trim(), text, addedAt: Date.now() })
      setRef('')
      setTick((t) => t + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card style={{ width: '100%' }}>
      <CardHeader>
        <Text variant="title-1">Add verse by reference</Text>
        <Text variant="body-2" style={{ color: 'var(--color-tc-2)', marginTop: '4px', display: 'block' }}>
          e.g. John 3:16, Psalm 23:1-6
        </Text>
      </CardHeader>
      <CardContent>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
          <Input
            value={ref}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRef(e.target.value)}
            placeholder="John 3:16"
            style={{ flex: 1 }}
          />
          <Button variant="primary" onClick={handleAdd} disabled={loading}>
            {loading ? '...' : 'Add'}
          </Button>
        </div>
        {error && (
          <Text variant="body-2" style={{ color: 'var(--color-tc-red, #FF4535)' }}>{error}</Text>
        )}
      </CardContent>
    </Card>
  )
}

function VersesSection() {
  const [verses, setVerses] = useState<SavedVerse[]>(getVerses())
  const [practiceLoading, setPracticeLoading] = useState(false)

  const refresh = () => setVerses(getVerses())

  const handleGeneratePractice = async (reference: string) => {
    setPracticeLoading(true)
    try {
      const blanks = await getPracticeVerse(reference, 'blanks')
      const firstLetters = await getPracticeVerse(reference, 'first-letters')
      setPractice(reference, { blanks, firstLetters })
      setPracticeRef(reference)
    } catch (err) {
      console.error(err)
    } finally {
      setPracticeLoading(false)
    }
  }

  return (
    <Card style={{ width: '100%' }}>
      <CardHeader>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="title-1">My verses</Text>
          <Button variant="default" onClick={refresh}>Refresh</Button>
        </div>
        <Text variant="body-2" style={{ color: 'var(--color-tc-2)', marginTop: '4px', display: 'block' }}>
          Generate practice (blanks) for each verse. Tap to reveal on G2.
        </Text>
      </CardHeader>
      <CardContent>
        {verses.length === 0 ? (
          <Text variant="body-2" style={{ color: 'var(--color-tc-2)' }}>
            No verses yet. Suggest or add verses above.
          </Text>
        ) : (
          verses.map((v) => (
            <div
              key={v.reference}
              style={{
                padding: '8px 0',
                borderBottom: '1px solid var(--color-tc-4, #e0e0e0)',
              }}
            >
              <Text variant="subtitle" style={{ display: 'block' }}>{v.reference}</Text>
              <Text variant="body-2" style={{ color: 'var(--color-tc-2)', marginTop: '4px', display: 'block' }}>
                {v.text.slice(0, 60)}...
              </Text>
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                <Button
                  variant={getPractice(v.reference) ? 'default' : 'primary'}
                  size="sm"
                  onClick={() => handleGeneratePractice(v.reference)}
                  disabled={practiceLoading}
                >
                  {getPractice(v.reference) ? 'Practice ready' : 'Generate practice'}
                </Button>
                <Button variant="default" size="sm" onClick={() => { removeVerse(v.reference); refresh(); }}>
                  Remove
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}

function ConnectionSection() {
  const handleConnect = () => {
    document.getElementById('connectBtn')?.click()
  }

  return (
    <Card style={{ width: '100%' }}>
      <CardHeader>
        <Text variant="title-1">G2 connection</Text>
      </CardHeader>
      <CardContent>
        <Button variant="primary" style={{ width: '100%' }} onClick={handleConnect}>
          Connect to G2
        </Button>
      </CardContent>
    </Card>
  )
}

function SettingsPanel() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <ApiKeySection />
      <SuggestSection />
      <AddVerseSection />
      <VersesSection />
      <ConnectionSection />
    </div>
  )
}

export function initUI(): void {
  const app = document.getElementById('app')
  if (!app) return

  for (const id of ['actionBtn']) {
    const el = document.getElementById(id)
    if (el) el.remove()
  }

  const connectBtn = document.getElementById('connectBtn')
  if (connectBtn) (connectBtn as HTMLElement).style.display = 'none'

  const heading = app.querySelector('h1')
  const status = document.getElementById('status')
  const eventLog = document.getElementById('event-log')

  const container = document.createElement('div')
  container.style.margin = '48px 0'

  if (heading) app.appendChild(heading)
  app.appendChild(container)
  if (status) app.appendChild(status)
  if (eventLog) app.appendChild(eventLog)

  createRoot(container).render(
    <React.StrictMode>
      <SettingsPanel />
    </React.StrictMode>,
  )
}
