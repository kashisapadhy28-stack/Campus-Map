import { useCallback, useEffect, useState } from 'react'
import type { NavigationData } from '../types'
import { publicUrl } from './useCampusData'

interface NavigationDataState {
  navigation: NavigationData | null
  loading: boolean
  error: string | null
  retry: () => void
}

export function useNavigationData(): NavigationDataState {
  const [navigation, setNavigation] = useState<NavigationData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoading(true)
    setError(null)

    fetch(publicUrl('data/navigation.json'), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`navigation.json failed (${response.status})`)
        return response.json() as Promise<NavigationData>
      })
      .then((json) => {
        if (!active) return
        setNavigation(json)
        setLoading(false)
      })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return
        setError(reason instanceof Error ? reason.message : 'Unable to load navigation data')
        setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { navigation, loading, error, retry }
}
