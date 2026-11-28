import { SENTIMENTS } from '../lib/sentiments'
import './Examples.css'

/**
 * One-tap sample sentences, fetched from the backend so the UI never
 * hardcodes Urdu strings.
 */
export default function Examples({ examples, onPick, disabled }) {
  if (!examples.length) return null

  return (
    <div className="examples">
      <p className="examples__label">Or try one</p>
      <ul className="examples__list">
        {examples.map((ex) => {
          const meta = SENTIMENTS[ex.label] ?? SENTIMENTS.neutral
          return (
            <li key={ex.text}>
              <button
                type="button"
                className="examples__chip"
                onClick={() => onPick(ex.text)}
                disabled={disabled}
                title={meta.verdict}
              >
                <span
                  className="examples__dot"
                  data-sentiment={ex.label}
                  aria-hidden="true"
                />
                <span className="examples__text">{ex.text}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
