"""
Time Series Analysis Laboratory Router for GridPulse AI.
Exposes endpoints for STL decomposition, ADF stationarity diagnostics, ACF/PACF autocorrelation, and differencing.
"""

from fastapi import APIRouter
from app.services.data_service import data_service
from app.services.ts_analysis_service import TimeSeriesAnalysisService

router = APIRouter(prefix="/api/analysis", tags=["Time Series Analysis Laboratory"])

@router.get("/decomposition")
def get_decomposition(period: int = 24):
    df = data_service.get_dataframe()
    return TimeSeriesAnalysisService.get_decomposition(df["demand_mw"], period=period)

@router.get("/stationarity")
def get_stationarity():
    df = data_service.get_dataframe()
    return TimeSeriesAnalysisService.test_stationarity_adf(df["demand_mw"])

@router.get("/autocorrelation")
def get_autocorrelation(nlags: int = 48):
    df = data_service.get_dataframe()
    return TimeSeriesAnalysisService.compute_acf_pacf(df["demand_mw"], nlags=nlags)

@router.get("/differencing")
def get_differencing():
    df = data_service.get_dataframe()
    return TimeSeriesAnalysisService.analyze_differencing(df["demand_mw"], seasonal_period=24)
