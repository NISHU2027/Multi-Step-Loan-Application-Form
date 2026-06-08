import { useEffect, useRef } from 'react'

export function useDebouncedAutoSave<T>(value: T, save: (value: T) => void, delay = 400) {
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    const timer = window.setTimeout(() => save(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, save, delay])
}
