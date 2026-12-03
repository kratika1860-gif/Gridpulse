"""
Dataset Management Router for GridPulse AI.
Handles dataset inspection, CSV ingestion, missing value remediation, and hourly resampling.
"""

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
import os
import pandas as pd
import numpy as np
from app.services.data_service import data_service, DEFAULT_DATA_DIR

router = APIRouter(prefix="/api/datasets", tags=["Dataset Management"])

@router.get("/summary")
def get_dataset_summary():
    return data_service.get_summary()

@router.get("/preview")
def get_dataset_preview(limit: int = 50):
    return data_service.get_preview(limit=limit)

@router.get("/series")
def get_dataset_series(days: int = 14):
    df = data_service.get_dataframe()
    is_daily = data_service.freq == "D"
    steps = min(len(df), days if is_daily else days * 24)
    slice_df = df.iloc[-steps:].copy()
    
    records = []
    time_fmt = "%Y-%m-%d" if is_daily else "%Y-%m-%d %H:%M"
    disp_fmt = "%b %d" if is_daily else "%m/%d %H:00"
    for dt, row in slice_df.iterrows():
        records.append({
            "timestamp": dt.strftime(time_fmt),
            "display": dt.strftime(disp_fmt),
            "demand_mw": round(float(row["demand_mw"]), 1),
            "temperature_f": round(float(row.get("temperature_f", 0.0)), 1),
            "temperature_c": round(float(row.get("temperature_c", 0.0)), 1),
            "humidity_pct": round(float(row.get("humidity_pct", 0.0)), 1),
            "is_weekend": int(row.get("is_weekend", 0))
        })
    return {"days": days, "total_points": len(records), "data": records}

@router.post("/upload")
async def upload_dataset(
    file: UploadFile = File(...),
    region_name: str = Form("Custom Region")
):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")
        
    save_path = os.path.join(DEFAULT_DATA_DIR, f"uploaded_{file.filename}")
    content = await file.read()
    with open(save_path, "wb") as f:
        f.write(content)
        
    try:
        # Validate CSV structure
        df_uploaded = pd.read_csv(save_path)
        # Attempt to switch active dataset
        data_service.data_path = save_path
        cleaned_df = data_service.get_dataframe(force_reload=True)
        return {
            "status": "success",
            "message": f"Dataset '{file.filename}' processed successfully.",
            "total_rows": len(cleaned_df),
            "start_time": cleaned_df.index.min().strftime("%Y-%m-%d %H:%M"),
            "end_time": cleaned_df.index.max().strftime("%Y-%m-%d %H:%M")
        }
    except Exception as e:
        # Revert to default PJM dataset if upload fails validation
        from app.services.data_service import DEFAULT_PJM_CSV
        data_service.data_path = DEFAULT_PJM_CSV
        data_service.get_dataframe(force_reload=True)
        raise HTTPException(status_code=400, detail=f"Failed to process CSV: {str(e)}")
