from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import suggestions

app = FastAPI(
    title="FitAi API",
    description="Backend pour les suggestions d'exercices et futures extensions ML",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(suggestions.router, prefix="/api/v1/suggestions", tags=["suggestions"])


@app.get("/health")
def health():
    return {"status": "ok", "service": "FitAi API"}
