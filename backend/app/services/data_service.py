"""
Data Ingestion, Preprocessing, and Split Service.
Loads official Grid-India & Copernicus ERA5 dataset by default.
Supports both Daily ('D') and Hourly ('h') regional electricity datasets.
Guarantees clean series, handles missing values, and enforces strict chronological splits.
"""

import os
import pandas as pd
import numpy as np
from typing import Tuple, Dict, Any, List, Optional
from datetime import datetime

DEFAULT_DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "data")
DEFAULT_INDIA_CSV = os.path.join(DEFAULT_DATA_DIR, "india_electricity_demand.csv")
DEFAULT_PJM_CSV = os.path.join(DEFAULT_DATA_DIR, "pjm_hourly_energy.csv")

class DataService:
    def __init__(self, data_path: str = DEFAULT_INDIA_CSV):
        self.data_path = data_path if os.path.exists(data_path) else DEFAULT_PJM_CSV
        self._df: Optional[pd.DataFrame] = None
        self.freq: str = "D"

    def get_dataframe(self, force_reload: bool = False) -> pd.DataFrame:
        """Loads and caches the cleaned DataFrame with a regular DatetimeIndex."""
        if self._df is not None and not force_reload:
            return self._df
            
        if not os.path.exists(self.data_path):
            if os.path.exists(DEFAULT_INDIA_CSV):
                self.data_path = DEFAULT_INDIA_CSV
            else:
                self.data_path = DEFAULT_PJM_CSV
                
        df = pd.read_csv(self.data_path)

        # Standardize column naming
        time_cols = [c for c in df.columns if any(k in c.lower() for k in ["time", "date"])]
        if not time_cols:
            raise ValueError("No timestamp or date column found in dataset.")
        time_col = time_cols[0]
        
        df[time_col] = pd.to_datetime(df[time_col])
        df = df.sort_values(time_col).reset_index(drop=True)
        df.set_index(time_col, inplace=True)
        
        # Standardize demand column
        demand_cols = [c for c in df.columns if any(k in c.lower() for k in ["demand", "mw", "load", "consumption"])]
        if not demand_cols:
            raise ValueError("No demand/MW load column found.")
        demand_col = demand_cols[0]
        if demand_col != "demand_mw":
            df.rename(columns={demand_col: "demand_mw"}, inplace=True)

        # Detect cadence: Daily vs Hourly
        median_delta_hours = pd.Series(df.index[1:] - df.index[:-1]).dt.total_seconds().median() / 3600.0
        if median_delta_hours >= 12.0:
            self.freq = "D"
            df = df.resample("D").first()
        else:
            self.freq = "h"
            df = df.resample("h").first()

        # Handle missing values contextually with interpolation
        for col in df.columns:
            if df[col].isnull().any():
                if pd.api.types.is_numeric_dtype(df[col]):
                    df[col] = df[col].interpolate(method="time").bfill().ffill()
                else:
                    df[col] = df[col].ffill().bfill()
                    
        # Feature columns if missing
        if "hour" not in df.columns:
            df["hour"] = df.index.hour
        if "day_of_week" not in df.columns:
            df["day_of_week"] = df.index.dayofweek
        if "month" not in df.columns:
            df["month"] = df.index.month
        if "is_weekend" not in df.columns:
            df["is_weekend"] = (df.index.dayofweek >= 5).astype(int)

        self._df = df
        return self._df

    def get_summary(self) -> Dict[str, Any]:
        """Provides high-level dataset statistics."""
        df = self.get_dataframe()
        return {
            "dataset_name": os.path.basename(self.data_path),
            "region": str(df["region"].iloc[0]) if "region" in df.columns else "Uttar Pradesh (India)",
            "total_records": len(df),
            "frequency": "Daily ('D')" if self.freq == "D" else "Hourly ('h')",
            "start_time": df.index.min().strftime("%Y-%m-%d"),
            "end_time": df.index.max().strftime("%Y-%m-%d"),
            "mean_demand_mw": round(float(df["demand_mw"].mean()), 1),
            "peak_demand_mw": round(float(df["demand_mw"].max()), 1),
            "min_demand_mw": round(float(df["demand_mw"].min()), 1),
            "std_demand_mw": round(float(df["demand_mw"].std()), 1),
            "columns": list(df.columns)
        }

    def get_preview(self, limit: int = 50) -> List[Dict[str, Any]]:
        """Returns the first `limit` rows formatted for frontend table display."""
        df = self.get_dataframe()
        preview_df = df.head(limit).reset_index()
        preview_df["timestamp"] = preview_df[preview_df.columns[0]].dt.strftime("%Y-%m-%d %H:%M")
        return preview_df.to_dict(orient="records")

    def chronological_split(
        self,
        train_ratio: float = 0.70,
        val_ratio: float = 0.15
    ) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """
        Splits data chronologically:
        Train: [0 : 70%]
        Validation: [70% : 85%]
        Test: [85% : 100%]
        """
        df = self.get_dataframe()
        n = len(df)
        train_idx = int(n * train_ratio)
        val_idx = int(n * (train_ratio + val_ratio))
        
        train_df = df.iloc[:train_idx].copy()
        val_df = df.iloc[train_idx:val_idx].copy()
        test_df = df.iloc[val_idx:].copy()
        
        return train_df, val_df, test_df

# Global singleton
data_service = DataService(DEFAULT_INDIA_CSV)
