import './ErrorNote.css'

/**
 * Error states. The message comes from the API layer, already written in
 * plain language; this only decides how loudly to say it.
 */
export default function ErrorNote({ error, onRetry }) {
  if (!error) return null

  const guidance = {
    network: 'Start the backend with the run script, then try again.',
    timeout: 'The model may still be warming up.',
    validation: 'Check the text and try again.',
    server: 'This is on our side, not yours.',
  }[error.kind]

  return (
    <div className="error" role="alert">
      <div className="error__body">
        <p className="error__message">{error.message}</p>
        {guidance && <p className="error__guidance">{guidance}</p>}
      </div>
      {onRetry && (
        <button type="button" className="error__retry" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}
