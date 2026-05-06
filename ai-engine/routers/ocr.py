from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
import cv2
import numpy as np
import base64
import re

router = APIRouter()

# Lazy-load EasyOCR to save startup time
_reader = None

def get_reader():
    global _reader
    if _reader is None:
        import easyocr
        _reader = easyocr.Reader(["en"], gpu=False, verbose=False)
    return _reader


CHEATING_KEYWORDS = [
    "chatgpt", "openai", "gemini", "claude", "bard", "stackoverflow",
    "chegg", "coursehero", "quizlet", "google search", "bing",
]

SUSPICIOUS_KEYWORDS = [
    "youtube", "gmail", "yahoo", "outlook", "facebook", "twitter",
    "instagram", "reddit", "discord", "whatsapp",
]

PERSONAL_KEYWORDS = [
    "calculator", "settings", "notepad", "calendar", "finder",
]


def classify_text(text_lower: str) -> dict:
    for kw in CHEATING_KEYWORDS:
        if kw in text_lower:
            return {"category": "cheating", "matched": kw}
    for kw in SUSPICIOUS_KEYWORDS:
        if kw in text_lower:
            return {"category": "suspicious", "matched": kw}
    for kw in PERSONAL_KEYWORDS:
        if kw in text_lower:
            return {"category": "personal", "matched": kw}
    return {"category": "unknown", "matched": ""}


def decode_image(data: bytes) -> np.ndarray:
    arr = np.frombuffer(data, np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)


@router.post("/extract")
async def extract_text(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    data = await file.read()
    img  = decode_image(data)
    if img is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    try:
        reader  = get_reader()
        results = reader.readtext(img, detail=0, paragraph=True)
        full_text = " ".join(results)
        classification = classify_text(full_text.lower())

        return JSONResponse({
            "success":    True,
            "text":       full_text,
            "lines":      results,
            "category":   classification["category"],
            "app_matched": classification["matched"],
            "char_count": len(full_text),
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OCR failed: {str(e)}")


@router.post("/classify-title")
async def classify_window_title(payload: dict):
    """Classify a window title or URL string."""
    title = payload.get("title", "").lower()
    result = classify_text(title)
    return {
        "success":  True,
        "category": result["category"],
        "matched":  result["matched"],
        "title":    title,
    }
