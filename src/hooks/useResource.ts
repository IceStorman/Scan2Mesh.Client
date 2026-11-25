import { useCallback, useEffect, useState } from 'react'

interface LoadResult<T> {
  arg: unknown
  version: number
  data?: T
  error?: Error
}

export function useResource<TArg, T>(fetcher: (arg: TArg, signal: AbortSignal) => Promise<T>, arg: TArg) {
  const [version, setVersion] = useState(0)
  const [manualVersion, setManualVersion] = useState<number | null>(null)
  const [result, setResult] = useState<LoadResult<T> | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetcher(arg, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setResult({ arg, version, data })
      })
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        const error = e instanceof Error ? e : new Error(String(e))
        setResult((prev) => ({ arg, version, data: prev && Object.is(prev.arg, arg) ? prev.data : undefined, error }))
      })

    return () => controller.abort()
  }, [fetcher, arg, version])

  const isForCurrentArg = result !== null && Object.is(result.arg, arg)

  const refresh = useCallback(() => {
    const next = version + 1
    setVersion(next)
    setManualVersion(next)
  }, [version])

  const reloadSilently = useCallback(() => setVersion((v) => v + 1), [])

  return {
    data: isForCurrentArg ? result.data : undefined,
    error: isForCurrentArg ? result.error : undefined,
    loading: !isForCurrentArg,
    refreshing: isForCurrentArg && manualVersion === version && result.version !== version,
    refresh,
    reloadSilently,
  }
}
