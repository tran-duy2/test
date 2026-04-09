import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'

interface UseApiOptions {
  immediate?: boolean
}

export function useApi<T>(
  endpoint: string,
  options: UseApiOptions = { immediate: true }
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const immediate = options.immediate ?? true

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.get<T>(endpoint)
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    if (immediate) {
      void fetchData()
    }
  }, [fetchData, immediate])

  return { data, loading, error, refetch: fetchData }
}
