"""
Main FastAPI Application Entrypoint for GridPulse AI.
Intelligent Electricity Demand Forecasting & Energy Analytics Platform.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app.routers import overview, forecast, analysis, models, alerts, datasets

# Initialize database schema
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="GridPulse AI API",
    description="Intelligent Electricity Demand Forecasting and Time Series Analytics Platform",
    version="1.0.0"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount feature routers
app.include_router(overview.router)
app.include_router(forecast.router)
app.include_router(analysis.router)
app.include_router(models.router)
app.include_router(alerts.router)
app.include_router(datasets.router)

@app.get("/")
def health_check():
    return {
        "status": "online",
        "service": "GridPulse AI — Intelligent Electricity Demand Forecasting Engine",
        "version": "1.0.0",
        "docs": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
