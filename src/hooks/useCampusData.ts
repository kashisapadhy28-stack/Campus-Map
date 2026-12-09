import { useCallback, useEffect, useState } from 'react'
import type { BuildingsData, CampusData } from '../types'

const base = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`

export const publicUrl = (path: string) => `${base}${path.replace(/^\//, '')}`

interface CampusDataState {
  campus: CampusData | null
  buildings: BuildingsData | null
  loading: boolean
  error: string | null
  retry: () => void
}

export function useCampusData(): CampusDataState {
  const [campus, setCampus] = useState<CampusData | null>(null)
  const [buildings, setBuildings] = useState<BuildingsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    setLoading(true)
    setError(null)

    Promise.all([
      fetch(publicUrl('data/campus.json'), { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error(`campus.json failed (${response.status})`)
        return response.json() as Promise<CampusData>
      }),
      fetch(publicUrl('data/buildings.json'), { signal: controller.signal }).then((response) => {
        if (!response.ok) throw new Error(`buildings.json failed (${response.status})`)
        return response.json() as Promise<BuildingsData>
      }),
    ])
      .then(([campusJson, buildingsJson]) => {
        if (!active) return
        setCampus(campusJson)
        setBuildings(buildingsJson)
        setLoading(false)
      })
      .catch((reason: unknown) => {
        if (!active || controller.signal.aborted) return
        setError(reason instanceof Error ? reason.message : 'Unable to load campus data')
        setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  return { campus, buildings, loading, error, retry }
}
