from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from routers import blur, ocr, risk

app = FastAPI(
    title="ProctorSense AI Engine",
    version="1.0.0",
    description="Privacy-aware proctoring AI service",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(blur.router,  prefix="/blur",  tags=["Privacy Blur"])
app.include_router(ocr.router,   prefix="/ocr",   tags=["OCR & Context"])
app.include_router(risk.router,  prefix="/risk",  tags=["Risk Score"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "ProctorSense AI Engine"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=os.getenv("HOST", "0.0.0.0"),
                port=int(os.getenv("PORT", 8000)), reload=True)
