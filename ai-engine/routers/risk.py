from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

CATEGORY_WEIGHTS = {"cheating": 5, "suspicious": 3, "personal": 1, "unknown": 2}
EVENT_WEIGHTS = {
    "tab_switch":      2,
    "blur":            1,
    "fullscreen_exit": 3,
    "copy_paste":      2,
    "right_click":     1,
    "cheating_app":    5,
    "suspicious_app":  3,
    "personal_app":    1,
}


class ViolationInput(BaseModel):
    eventType:   str
    category:    str  = "suspicious"
    duration:    float = 0
    appDetected: str  = ""


class RiskRequest(BaseModel):
    violations: List[ViolationInput]
    sessionDuration: Optional[float] = 600   # seconds


def score_violation(v: ViolationInput) -> float:
    base   = EVENT_WEIGHTS.get(v.eventType, 2)
    cat    = CATEGORY_WEIGHTS.get(v.category, 2)
    dur_bonus = min(v.duration, 60) * 0.15   # capped at 60s
    return base + cat + dur_bonus


def compute_risk(total_score: float) -> str:
    if total_score >= 20: return "high"
    if total_score >= 8:  return "medium"
    return "low"


def build_explanation(violations: List[ViolationInput]) -> str:
    if not violations:
        return "No suspicious activity detected."
    lines = []
    cheating  = [v for v in violations if v.category == "cheating"]
    suspicious= [v for v in violations if v.category == "suspicious"]
    if cheating:
        apps = ", ".join(set(v.appDetected for v in cheating if v.appDetected)) or "unknown tool"
        lines.append(f"⚠️ Cheating tools accessed: {apps} ({len(cheating)} event(s)).")
    if suspicious:
        lines.append(f"🔶 {len(suspicious)} suspicious event(s) detected (tab switches, focus loss).")
    if len(violations) > 5:
        lines.append(f"📊 High frequency: {len(violations)} total violations in session.")
    return " ".join(lines) or "Minor violations detected."


@router.post("/calculate")
def calculate_risk(req: RiskRequest):
    scored = [(v, score_violation(v)) for v in req.violations]
    total  = sum(s for _, s in scored)
    level  = compute_risk(total)
    expl   = build_explanation(req.violations)

    breakdown = [
        {
            "eventType":   v.eventType,
            "category":    v.category,
            "appDetected": v.appDetected,
            "duration":    v.duration,
            "points":      round(s, 2),
        }
        for v, s in scored
    ]

    return {
        "success":      True,
        "riskLevel":    level,
        "totalScore":   round(total, 2),
        "explanation":  expl,
        "breakdown":    breakdown,
        "violationCount": len(req.violations),
    }


@router.post("/explain")
def explain_single(payload: dict):
    event    = payload.get("eventType", "tab_switch")
    app      = payload.get("appDetected", "")
    duration = float(payload.get("duration", 0))
    category = payload.get("category", "suspicious")

    app_str = f' "{app}"' if app else ""
    dur_str = f" for {int(duration)} second(s)" if duration > 0 else ""

    templates = {
        "tab_switch":      f"Student switched to another tab{app_str}{dur_str}.",
        "blur":            f"Browser window lost focus{dur_str}.",
        "fullscreen_exit": f"Student exited fullscreen mode{dur_str}.",
        "copy_paste":      "Copy or paste action was detected.",
        "right_click":     "Right-click context menu was triggered.",
        "cheating_app":    f"Potential cheating tool{app_str} was accessed{dur_str}!",
        "suspicious_app":  f"Suspicious application{app_str} detected{dur_str}.",
        "personal_app":    f"Personal application{app_str} opened{dur_str}.",
    }
    explanation = templates.get(event, f"Unknown event detected{dur_str}.")
    points = CATEGORY_WEIGHTS.get(category, 2) + EVENT_WEIGHTS.get(event, 2)

    return {
        "success":     True,
        "explanation": explanation,
        "riskPoints":  points,
        "riskLevel":   "high" if points >= 7 else "medium" if points >= 4 else "low",
    }
