"""Pydantic schemas for the sentiment API."""

from typing import Literal

from pydantic import BaseModel, Field

SentimentLabel = Literal["negative", "neutral", "positive"]


class PredictRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="Roman Urdu text to classify.",
        examples=["aaj din bohat acha guzra"],
    )


class Scores(BaseModel):
    negative: float
    neutral: float
    positive: float


class PredictResponse(BaseModel):
    text: str = Field(..., description="Echoed, whitespace-normalised input.")
    label: SentimentLabel = Field(..., description="Highest-scoring label.")
    confidence: float = Field(..., ge=0.0, le=1.0)
    scores: Scores = Field(..., description="Softmax probability per class.")
    uncertain: bool = Field(
        ...,
        description=(
            "True when the top score is below the confidence threshold, or the "
            "margin over the runner-up is too small to be meaningful."
        ),
    )


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    model_loaded: bool
    device: str


class Example(BaseModel):
    text: str
    label: SentimentLabel


class ExamplesResponse(BaseModel):
    examples: list[Example]
