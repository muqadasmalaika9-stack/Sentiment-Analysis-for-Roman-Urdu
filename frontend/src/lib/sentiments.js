/**
 * Presentation metadata for each sentiment.
 *
 * The backend only ever returns the machine labels; everything the user
 * reads is decided here, so wording can change without touching the API.
 */

export const SENTIMENTS = {
  positive: {
    id: 'positive',
    verdict: 'Positive',
    gloss: 'Warm, approving, glad.',
  },
  negative: {
    id: 'negative',
    verdict: 'Negative',
    gloss: 'Cold, critical, disappointed.',
  },
  neutral: {
    id: 'neutral',
    verdict: 'Neutral',
    gloss: 'Flat, factual, no strong feeling.',
  },
  unknown: {
    id: 'unknown',
    verdict: 'Unclear',
    gloss: 'Not enough signal to call it.',
  },
}

export const SCORE_ORDER = ['positive', 'neutral', 'negative']

export function sentimentOf(result) {
  if (!result) return null
  return result.uncertain ? SENTIMENTS.unknown : SENTIMENTS[result.label]
}

export function accentKeyOf(result) {
  if (!result) return 'neutral'
  return result.uncertain ? 'unknown' : result.label
}
