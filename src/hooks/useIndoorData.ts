import { useCallback, useEffect, useState } from 'react'
import type { IndoorData } from '../types'
import { publicUrl } from './useCampusData'

interface IndoorDataState {
  indoor: IndoorData | null
  loading: boolean
  error: string | null
  retry: () => void
}

export function useIndoorData(): IndoorDataState {
  const [indoor, setIndoor] = useState<IndoorData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoading(true)
    setError(null)

    fetch(publicUrl('data/indoor.json'), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`indoor.json failed (${response.status})`)
        return response.json() as Promise<IndoorData>
      })
      .then((json) => {
        if (!active) return
        setIndoor(json)
        setLoading(false)
      })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return
        setError(reason instanceof Error ? reason.message : 'Unable to load indoor map data')
        setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { indoor, loading, error, retry }
}
