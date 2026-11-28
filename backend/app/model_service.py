"""Model loading and inference.

The model is loaded once and held in memory; every request reuses it.
Loading takes a couple of seconds, so we do it at startup rather than
on the first user request.
"""

from __future__ import annotations

import logging
import threading
from pathlib import Path

import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer

from .schemas import PredictResponse, Scores

logger = logging.getLogger(__name__)

# Repo layout: app/backend/app/model_service.py -> app/model/
MODEL_DIR = Path(__file__).resolve().parents[2] / "model"

MAX_TOKENS = 128

# A prediction is flagged uncertain only when the top class is genuinely weak.
#
# A margin-over-runner-up rule was tried and removed: measured on a labelled
# set, the model's wrong answers arrive *confidently* (0.84-0.96), so a margin
# gate never caught them, while it did flag correct mid-confidence positives
# (e.g. 0.57 confidence on a clearly warm sentence). Confidence alone catches
# the genuinely undecided cases without penalising good predictions.
MIN_CONFIDENCE = 0.50


class ModelService:
    def __init__(self, model_dir: Path = MODEL_DIR) -> None:
        self.model_dir = model_dir
        self._lock = threading.Lock()
        self._tokenizer = None
        self._model = None
        self.device = "cpu"

    @property
    def is_loaded(self) -> bool:
        return self._model is not None and self._tokenizer is not None

    def load(self) -> None:
        """Load tokenizer and weights. Safe to call more than once."""
        with self._lock:
            if self.is_loaded:
                return

            if not self.model_dir.exists():
                raise FileNotFoundError(f"Model directory not found: {self.model_dir}")

            logger.info("Loading model from %s", self.model_dir)
            self._tokenizer = AutoTokenizer.from_pretrained(str(self.model_dir))
            self._model = AutoModelForSequenceClassification.from_pretrained(
                str(self.model_dir)
            )
            self._model.to(self.device)
            self._model.eval()
            logger.info(
                "Model ready on %s | labels: %s",
                self.device,
                self._model.config.id2label,
            )

    def predict(self, text: str) -> PredictResponse:
        if not self.is_loaded:
            raise RuntimeError("Model is not loaded")

        assert self._tokenizer is not None and self._model is not None
        clean = " ".join(text.split())

        encoded = self._tokenizer(
            clean,
            return_tensors="pt",
            truncation=True,
            max_length=MAX_TOKENS,
            padding=True,
        ).to(self.device)

        with torch.inference_mode():
            logits = self._model(**encoded).logits
            probs = torch.softmax(logits, dim=-1)[0].tolist()

        id2label = self._model.config.id2label
        named = {id2label[i]: p for i, p in enumerate(probs)}

        ordered = sorted(named.items(), key=lambda kv: kv[1], reverse=True)
        top_label, top_score = ordered[0]

        uncertain = top_score < MIN_CONFIDENCE

        return PredictResponse(
            text=clean,
            label=top_label,
            confidence=round(top_score, 4),
            scores=Scores(
                negative=round(named["negative"], 4),
                neutral=round(named["neutral"], 4),
                positive=round(named["positive"], 4),
            ),
            uncertain=uncertain,
        )


service = ModelService()
