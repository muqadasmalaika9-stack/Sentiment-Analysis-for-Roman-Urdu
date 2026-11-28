import { useEffect, useRef } from 'react'
import './Composer.css'

/**
 * The single input on the page: a textarea that grows with content and
 * submits on Enter (Shift+Enter for a newline).
 */
export default function Composer({
  value,
  onChange,
  onSubmit,
  isLoading,
  canSubmit,
  maxChars,
  inputRef,
}) {
  const textareaRef = useRef(null)
  const ref = inputRef ?? textareaRef

  // Grow the box to fit its content, capped by CSS max-height.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`
  }, [value, ref])

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (canSubmit) onSubmit(event)
    }
  }

  const remaining = maxChars - value.length
  const nearLimit = remaining <= 100

  return (
    <form className="composer" onSubmit={onSubmit}>
      <label className="sr-only" htmlFor="composer-input">
        Roman Urdu text to analyse
      </label>

      <div className="composer__field">
        <textarea
          id="composer-input"
          ref={ref}
          className="composer__input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Likhein… misal ke taur par: aaj din bohat acha guzra"
          rows={1}
          maxLength={maxChars}
          spellCheck={false}
          autoComplete="off"
          disabled={isLoading}
        />

        <button
          type="submit"
          className="composer__submit"
          disabled={!canSubmit}
          aria-label="Analyse sentiment"
        >
          {isLoading ? (
            <span className="composer__spinner" aria-hidden="true" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          )}
        </button>
      </div>

      <div className="composer__meta">
        <span className="composer__hint">
          Enter to analyse
          <span className="composer__hint-sep">·</span>
          Shift+Enter for a new line
        </span>

        {nearLimit && (
          <span className="composer__count" aria-live="polite">
            {remaining} left
          </span>
        )}
      </div>
    </form>
  )
}
