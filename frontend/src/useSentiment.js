import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, fetchExamples, predict } from './lib/api'

const MAX_CHARS = 2000

/**
 * Owns all state for the sentiment screen: the draft text, the request
 * lifecycle, the last result, history and examples.
 */
export function useSentiment() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])
  const [examples, setExamples] = useState([])
  const inFlight = useRef(null)

  useEffect(() => {
    let cancelled = false
    fetchExamples()
      .then((data) => {
        if (!cancelled) setExamples(data.examples ?? [])
      })
      .catch(() => {
        // Examples are a convenience; failing silently is correct here.
      })
    return () => {
      cancelled = true
    }
  }, [])

  const analyse = useCallback(
    async (raw) => {
      const value = (raw ?? '').trim()
      if (!value || inFlight.current) return

      setStatus('loading')
      setError(null)

      const token = Symbol('request')
      inFlight.current = token

      try {
        const data = await predict(value)
        if (inFlight.current !== token) return

        setResult(data)
        setStatus('success')
        setHistory((prev) => {
          const next = [{ ...data, timestamp: Date.now() }, ...prev]
          return next.slice(0, 6)
        })
      } catch (err) {
        if (inFlight.current !== token) return
        setError(
          err instanceof ApiError
            ? err
            : new ApiError('Something went wrong.', { kind: 'server' }),
        )
        setStatus('error')
      } finally {
        if (inFlight.current === token) inFlight.current = null
      }
    },
    [],
  )

  const submit = useCallback(
    (event) => {
      event?.preventDefault()
      analyse(text)
    },
    [analyse, text],
  )

  const reset = useCallback(() => {
    setResult(null)
    setStatus('idle')
    setError(null)
    setText('')
  }, [])

  const useExample = useCallback(
    (value) => {
      setText(value)
      analyse(value)
    },
    [analyse],
  )

  const replay = useCallback(
    (item) => {
      setText(item.text)
      setResult(item)
      setStatus('success')
      setError(null)
    },
    [],
  )

  return {
    text,
    setText: (value) => setText(value.slice(0, MAX_CHARS)),
    maxChars: MAX_CHARS,
    result,
    status,
    error,
    history,
    examples,
    isLoading: status === 'loading',
    canSubmit: text.trim().length > 0 && status !== 'loading',
    submit,
    reset,
    useExample,
    replay,
  }
}
