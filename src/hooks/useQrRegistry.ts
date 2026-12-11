import { useCallback, useEffect, useState } from 'react'
import type { QrRegistry } from '../types'
import { publicUrl } from './useCampusData'

interface QrRegistryState {
  registry: QrRegistry | null
  loading: boolean
  error: string | null
  retry: () => void
}

export function useQrRegistry(): QrRegistryState {
  const [registry, setRegistry] = useState<QrRegistry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoading(true)
    setError(null)

    fetch(publicUrl('data/qr-registry.json'), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`qr-registry.json failed (${response.status})`)
        return response.json() as Promise<QrRegistry>
      })
      .then((json) => {
        if (!active) return
        setRegistry(json)
        setLoading(false)
      })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return
        setError(reason instanceof Error ? reason.message : 'Unable to load the QR registry')
        setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { registry, loading, error, retry }
}
