"""
Peak Demand Alerts and Grid Recommendation Router.
"""

from fastapi import APIRouter
from app.services.data_service import data_service
from app.services.ml_service import ml_service
from app.services.peak_service import PeakDemandService

router = APIRouter(prefix="/api/alerts", tags=["Peak Demand Alerts"])

@router.get("/current")
def get_current_alerts():
    df = data_service.get_dataframe()
    series = df["demand_mw"]
    recent_history = df.iloc[-180:]
    forecast_df = ml_service.generate_lstm_forecast(recent_history, horizon_hours=14)
    region = str(df["region"].iloc[0]) if "region" in df.columns else "Uttar Pradesh (Grid-India)"
    return PeakDemandService.analyze_peak_demand(forecast_df, series, region=region)
