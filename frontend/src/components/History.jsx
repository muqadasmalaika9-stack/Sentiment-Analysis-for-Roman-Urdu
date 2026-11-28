import { SENTIMENTS, accentKeyOf } from '../lib/sentiments'
import './History.css'

/**
 * The last few analyses, newest first. Clicking one restores it.
 */
export default function History({ items, onReplay }) {
  if (items.length === 0) return null

  return (
    <section className="history" aria-label="Recent analyses">
      <p className="history__label">Recent</p>
      <ul className="history__list">
        {items.map((item) => {
          const key = accentKeyOf(item)
          const meta = SENTIMENTS[key]
          return (
            <li key={`${item.timestamp}-${item.text.slice(0, 12)}`}>
              <button
                type="button"
                className="history__item"
                onClick={() => onReplay(item)}
                data-sentiment={key}
              >
                <span className="history__verdict">{meta.verdict}</span>
                <span className="history__text">{item.text}</span>
                <span className="history__conf">
                  {Math.round(item.confidence * 100)}%
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
