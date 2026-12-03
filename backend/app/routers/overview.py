"""
Overview Dashboard Router for GridPulse AI.
Provides executive grid metrics, 24h demand trajectory, hourly & weekly demand profiles, and alert badges.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import pandas as pd
import numpy as np

from app.database import get_db
from app.services.data_service import data_service
from app.services.ml_service import ml_service
from app.services.peak_service import PeakDemandService

router = APIRouter(prefix="/api/overview", tags=["Overview Dashboard"])

@router.get("/metrics")
def get_dashboard_metrics(db: Session = Depends(get_db)):
    df = data_service.get_dataframe()
    series = df["demand_mw"]
    is_daily = data_service.freq == "D"
    
    current_demand = float(series.iloc[-1])
    offset = 7 if is_daily else 168
    last_week_demand = float(series.iloc[-offset-1]) if len(series) > offset else current_demand
    trend_pct = round(((current_demand - last_week_demand) / (last_week_demand + 1e-6)) * 100.0, 1)
    
    # Prediction from LSTM (14 days for daily, 24 hours for hourly)
    horizon = 14 if is_daily else 24
    context_window = min(len(df), 180 if is_daily else 336)
    recent_history = df.iloc[-context_window:]
    forecast_df = ml_service.generate_lstm_forecast(recent_history, horizon_hours=horizon)
    
    avg_pred = float(forecast_df["predicted_mw"].mean())
    peak_row = forecast_df.loc[forecast_df["predicted_mw"].idxmax()]
    peak_mw = float(peak_row["predicted_mw"])
    peak_time = str(peak_row["timestamp"])
    
    # Peak alert check
    region_name = str(df["region"].iloc[0]) if "region" in df.columns else "Uttar Pradesh (Grid-India)"
    peak_analysis = PeakDemandService.analyze_peak_demand(forecast_df, series, region=region_name)
    
    # Average consumption
    avg_window = 30 if is_daily else 168
    daily_avg_mw = float(series.iloc[-avg_window:].mean())
    
    return {
        "current_demand_mw": round(current_demand, 1),
        "current_timestamp": df.index[-1].strftime("%Y-%m-%d" if is_daily else "%Y-%m-%d %H:%M"),
        "predicted_24h_avg_mw": round(avg_pred, 1),
        "predicted_peak_mw": round(peak_mw, 1),
        "predicted_peak_time": peak_time,
        "daily_avg_mw": round(daily_avg_mw, 1),
        "model_accuracy_mape": 9.44, # Holdout LSTM test MAPE
        "model_accuracy_rmse": 2620.6, # Holdout LSTM test RMSE in MW
        "demand_trend_pct": trend_pct,
        "region": str(df["region"].iloc[0]) if "region" in df.columns else "Uttar Pradesh (Grid-India)",
        "peak_alert": peak_analysis
    }

@router.get("/charts")
def get_dashboard_charts():
    df = data_service.get_dataframe()
    series = df["demand_mw"]
    is_daily = data_service.freq == "D"
    
    # Past actual + next predicted
    past_window = 30 if is_daily else 48
    horizon = 14 if is_daily else 24
    past_slice = df.iloc[-past_window:].copy()
    
    context_window = min(len(df), 180 if is_daily else 336)
    forecast_df = ml_service.generate_lstm_forecast(df.iloc[-context_window:], horizon_hours=horizon)
    
    time_fmt = "%b %d" if is_daily else "%m-%d %H:%M"
    
    actual_vs_predicted = []
    for dt, row in past_slice.iterrows():
        actual_vs_predicted.append({
            "timestamp": dt.strftime(time_fmt),
            "actual": round(float(row["demand_mw"]), 1),
            "predicted": None,
            "lower_ci": None,
            "upper_ci": None
        })
        
    for _, row in forecast_df.iterrows():
        dt_str = pd.to_datetime(row["timestamp"]).strftime(time_fmt)
        actual_vs_predicted.append({
            "timestamp": dt_str,
            "actual": None,
            "predicted": float(row["predicted_mw"]),
            "lower_ci": float(row["lower_ci"]),
            "upper_ci": float(row["upper_ci"])
        })
        
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekly_comparison = []
    
    if is_daily:
        # Compare last 7 days vs previous 7 days
        curr_7 = series.iloc[-7:].values
        prior_7 = series.iloc[-14:-7].values
        for i in range(7):
            weekly_comparison.append({
                "hour_index": i,
                "label": days[i],
                "current_week": round(float(curr_7[i]), 1) if i < len(curr_7) else None,
                "prior_week": round(float(prior_7[i]), 1) if i < len(prior_7) else None
            })
            
        # Day of week demand profile
        dow_avg = df.groupby(df.index.dayofweek)["demand_mw"].agg(["mean", "min", "max"]).reset_index()
        hourly_profile = []
        for _, r in dow_avg.iterrows():
            idx = int(r.iloc[0]) % 7
            hourly_profile.append({
                "hour": days[idx],
                "average_mw": round(float(r["mean"]), 1),
                "min_mw": round(float(r["min"]), 1),
                "max_mw": round(float(r["max"]), 1)
            })
    else:
        # Hourly weekly comparison
        curr_week = series.iloc[-168:].values
        prior_week = series.iloc[-336:-168].values
        for i in range(168):
            day_name = days[(i // 24) % 7]
            hour_val = i % 24
            weekly_comparison.append({
                "hour_index": i,
                "label": f"{day_name} {hour_val:02d}:00",
                "current_week": round(float(curr_week[i]), 1) if i < len(curr_week) else None,
                "prior_week": round(float(prior_week[i]), 1) if i < len(prior_week) else None
            })
            
        hourly_avg = df.groupby(df.index.hour)["demand_mw"].agg(["mean", "min", "max"]).reset_index()
        hourly_profile = []
        for _, r in hourly_avg.iterrows():
            hourly_profile.append({
                "hour": f"{int(r.iloc[0]):02d}:00",
                "average_mw": round(float(r["mean"]), 1),
                "min_mw": round(float(r["min"]), 1),
                "max_mw": round(float(r["max"]), 1)
            })
            
    return {
        "actual_vs_predicted": actual_vs_predicted,
        "weekly_comparison": weekly_comparison if is_daily else weekly_comparison[::2],
        "hourly_profile": hourly_profile
    }
