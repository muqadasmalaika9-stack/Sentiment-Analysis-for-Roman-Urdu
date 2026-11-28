# Roman Urdu Sentiment

A fine-tuned DistilBERT model for Roman Urdu sentiment classification, served via FastAPI with a React frontend.

## Status

Phase 0 complete — repository scaffolded, model in place and verified.

## Structure

```
app/
├── model/           Fine-tuned DistilBERT (weights not tracked in git)
├── backend/         FastAPI server
└── frontend/        React + Vite interface
```

## Model

- **Architecture:** DistilBERT (`DistilBertForSequenceClassification`), 6 layers, 768 hidden dim
- **Classes:** `negative` (0), `neutral` (1), `positive` (2)
- **Tokenizer:** WordPiece, 119,547-token multilingual vocabulary

> The weight files (`model.safetensors`, ~517 MB) are excluded from git.
> See the deployment section for how to obtain them.

## Running

Setup instructions land here once the backend and frontend are built.
