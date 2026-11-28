# Sentiment Analysis for Roman Urdu

A fine-tuned DistilBERT classifier for Roman Urdu sentiment, served through a
FastAPI backend with a React frontend. Type a sentence, get a verdict.

![Hero](docs/screenshots/01-hero.png)

---

## Screenshots

**Positive**

![Positive result](docs/screenshots/02-positive.png)

**Negative**

![Negative result](docs/screenshots/03-negative.png)

**Low confidence**

![Unclear result](docs/screenshots/04-unclear.png)

---

## What it does

The app classifies a Roman Urdu sentence as **positive**, **negative**, or
**neutral**, and shows the model's confidence and per-class scores.

| Field | Type | Notes |
| --- | --- | --- |
| `text` | string | The analysed sentence |
| `label` | `negative` \| `neutral` \| `positive` | Highest-scoring class |
| `confidence` | float | Softmax probability of the top class |
| `scores` | object | Probability for each of the three classes |
| `uncertain` | bool | True when confidence is below 0.50 |

The **Unclear** state appears when the model can't decide — the app says so
instead of guessing with false confidence.

---

## Architecture

```
┌──────────────┐   fetch /api/predict    ┌─────────────────┐
│   React 19   │ ──────────────────────► │    FastAPI      │
│   + Vite 8   │ ◄────────────────────── │                 │
└──────────────┘      JSON response      └────────┬────────┘
                                                   │ loaded once
                                                   ▼
                                        ┌─────────────────────┐
                                        │  DistilBERT         │
                                        │  (transformers)     │
                                        └─────────────────────┘
```

- **Frontend** — React 19, Vite 8, plain CSS with design tokens. No UI library,
  no component framework, self-hosted fonts so it works offline.
- **Backend** — FastAPI. The model loads **once** at startup and is reused for
  every request; a prediction takes roughly 170 ms on CPU.
- **Model** — `DistilBertForSequenceClassification`, 6 layers, 768 hidden size,
  fine-tuned on a Roman Urdu sentiment dataset.

### Project layout

```
.
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app, routes, static file serving
│   │   ├── model_service.py  # Model loading + inference
│   │   ├── schemas.py        # Pydantic request/response models
│   │   └── examples.py       # Sample sentences served to the UI
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # Composer, Result, Examples, History, ErrorNote
│   │   ├── lib/              # API client, sentiment metadata
│   │   ├── styles/           # Design tokens + global styles
│   │   ├── useSentiment.js   # State hook
│   │   └── App.jsx
│   └── vite.config.js
├── docs/screenshots/
└── model/                    # Weights — not tracked in git
```

---

## Setup

### Prerequisites

- Python 3.10+
- Node.js 18+

### 1. Model weights

The fine-tuned weights are **not in this repository** (~517 MB, too large for
git). Place them in `model/`:

```
model/
├── config.json
├── model.safetensors
├── tokenizer.json
└── tokenizer_config.json
```

The label mapping in `config.json` should be:

```json
"id2label": {
  "0": "negative",
  "1": "neutral",
  "2": "positive"
}
```

### 2. Backend

```bash
python -m venv .venv
source .venv/Scripts/activate      # Windows
# source .venv/bin/activate       # macOS / Linux

pip install -r backend/requirements.txt
```

### 3. Frontend

```bash
cd frontend
npm install
npm run build
```

### 4. Run

```bash
cd backend
python -m uvicorn app.main:app --port 8000
```

Open **http://localhost:8000**

FastAPI serves the built frontend and the API on the same port.

---

## Development

For live-reloading on the frontend, run the two servers separately:

```bash
# Terminal 1 — API
cd backend && python -m uvicorn app.main:app --port 8000 --reload

# Terminal 2 — UI with hot reload
cd frontend && npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` to port 8000.

---

## API

### `POST /api/predict`

```bash
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "aaj mausam kitna pyara hai, dil khush ho gaya"}'
```

```json
{
  "text": "aaj mausam kitna pyara hai, dil khush ho gaya",
  "label": "positive",
  "confidence": 0.9811,
  "scores": {
    "negative": 0.0158,
    "neutral": 0.003,
    "positive": 0.9811
  },
  "uncertain": false
}
```

### `GET /api/health`

```json
{ "status": "ok", "model_loaded": true, "device": "cpu" }
```

### `GET /api/examples`

Returns the sample sentences the UI shows as one-tap chips.

---

## Model limitations

Worth knowing before you rely on the output.

**Confident mistakes.** The model does not only get uncertain cases wrong — it
gets some cases wrong *confidently*. Measured on a hand-labelled set:

| Input | Predicted | Confidence |
| --- | --- | --- |
| `bohat bura experience raha` | positive | 0.96 |
| `staff bohat rude hai` | positive | 0.84 |

Because these arrive with high confidence, no UI threshold can suppress them.
A confidence gate would have to be set high enough to also reject correct
predictions, so the app only flags genuinely undecided input (below 0.50).

**Neutral is the weakest class.** Neutral text splits roughly evenly across
all three labels and rarely exceeds ~0.69 confidence. Treat neutral verdicts
with more suspicion than positive or negative ones.

**The tokenizer is multilingual, not Roman-Urdu-specific.** It uses a
119,547-token multilingual WordPiece vocabulary with `lowercase: false`. Common
Roman Urdu words are not whole tokens and get split into sub-word fragments,
which likely contributes to the errors above.

These are training-data and fine-tuning issues rather than application bugs.
Improving them would mean retraining on a broader, more balanced Roman Urdu
corpus with a domain-specific tokenizer.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Model | DistilBERT via Hugging Face Transformers |
| API | FastAPI + Uvicorn + Pydantic |
| Frontend | React 19 + Vite 8 |
| Styling | Plain CSS, design tokens, self-hosted variable fonts |
| Icons | Inline SVG |

---

## License

Released under the MIT License.
