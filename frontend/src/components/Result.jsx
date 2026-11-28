import { SCORE_ORDER, sentimentOf } from '../lib/sentiments'
import './Result.css'

/**
 * The verdict. One word, set enormous, with the confidence and the
 * per-class breakdown beneath it.
 */
export default function Result({ result }) {
  const sentiment = sentimentOf(result)
  if (!result || !sentiment) return null

  const pct = Math.round(result.confidence * 100)

  return (
    <section className="result animate-bloom" aria-live="polite">
      <p className="result__eyebrow">
        {result.uncertain ? 'Low confidence' : 'Verdict'}
      </p>

      <h2 className="result__verdict">{sentiment.verdict}</h2>

      <p className="result__gloss">{sentiment.gloss}</p>

      <div className="result__confidence">
        <div
          className="result__track"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Model confidence"
        >
          <span className="result__fill" style={{ '--value': `${pct}%` }} />
        </div>
        <span className="result__pct">{pct}%</span>
      </div>

      <dl className="result__scores">
        {SCORE_ORDER.map((key) => (
          <div className="result__score" key={key}>
            <dt>{key}</dt>
            <dd>{(result.scores[key] * 100).toFixed(1)}</dd>
          </div>
        ))}
      </dl>

      <p className="result__quoted">“{result.text}”</p>
    </section>
  )
}
