import { useEffect, useRef } from 'react'
import Composer from './components/Composer'
import ErrorNote from './components/ErrorNote'
import Examples from './components/Examples'
import History from './components/History'
import Result from './components/Result'
import { useSentiment } from './useSentiment'
import { accentKeyOf } from './lib/sentiments'
import './App.css'

export default function App() {
  const s = useSentiment()
  const inputRef = useRef(null)
  const accent = accentKeyOf(s.result)

  // Focus the input on load so the user can type immediately.
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function handleReset() {
    s.reset()
    inputRef.current?.focus()
  }

  return (
    <div className="app" data-sentiment={accent}>
      {/* Ambient wash: a single soft radial that picks up the accent. */}
      <div className="app__glow" aria-hidden="true" />

      <header className="app__header animate-rise">
        <span className="app__mark">Roman Urdu</span>
        <span className="app__mark-sub">Sentiment</span>
      </header>

      <main className="app__main">
        <div className="app__intro">
          <h1
            className="app__headline animate-rise"
            style={{ animationDelay: '60ms' }}
          >
            How does
            <br />
            it <em>feel</em>?
          </h1>

          <p className="app__lede animate-rise" style={{ animationDelay: '140ms' }}>
            Paste any Roman Urdu sentence. We&rsquo;ll tell you whether it reads
            positive, negative, or flat.
          </p>
        </div>

        <div
          className="app__composer-wrap animate-rise"
          style={{ animationDelay: '220ms' }}
        >
          <Composer
            value={s.text}
            onChange={s.setText}
            onSubmit={s.submit}
            isLoading={s.isLoading}
            canSubmit={s.canSubmit}
            maxChars={s.maxChars}
            inputRef={inputRef}
          />

          <Examples
            examples={s.examples}
            onPick={s.useExample}
            disabled={s.isLoading}
          />
        </div>

        {s.error && <ErrorNote error={s.error} onRetry={() => s.submit()} />}

        {s.status === 'success' && s.result && (
          <>
            <Result result={s.result} />

            <div className="app__actions">
              <button type="button" className="app__reset" onClick={handleReset}>
                Analyze another
              </button>
            </div>

            <History items={s.history} onReplay={s.replay} />
          </>
        )}
      </main>

      <footer className="app__footer">
        <span>DistilBERT · fine-tuned on Roman Urdu</span>
        <span className="app__footer-dot">·</span>
        <span>Runs locally, nothing leaves your machine</span>
      </footer>
    </div>
  )
}
