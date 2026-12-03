"""
Preprocessor & Integrator for Real Indian Regional Grid Datasets:
Merges:
1. National Power Portal (NPP) / Grid-India State Peak Electricity Demand (MW) from corrected_peak_met_MW.csv
2. Copernicus ERA5 Atmospheric Reanalysis for Uttar Pradesh (Uttar_Pradesh.csv)
Spanning 3,954 daily observations from 2013-01-01 to 2024-04-27 (11+ years).
"""

import os
import numpy as np
import pandas as pd

def build_india_energy_dataset():
    data_dir = os.path.dirname(os.path.abspath(__file__))
    peak_file = os.path.join(data_dir, "corrected_peak_met_MW.csv")
    climate_file = os.path.join(data_dir, "Uttar_Pradesh.csv")
    
    if not os.path.exists(peak_file) or not os.path.exists(climate_file):
        raise FileNotFoundError("Source CSVs not found in data directory.")
        
    df_peak = pd.read_csv(peak_file)
    df_clim = pd.read_csv(climate_file)
    
    df_peak["Date"] = pd.to_datetime(df_peak["Date"])
    df_clim["date"] = pd.to_datetime(df_clim["date"])
    
    # Merge on date
    merged = pd.merge(df_peak[["Date", "Uttar Pradesh", "Total"]], df_clim, left_on="Date", right_on="date")
    merged = merged.sort_values("Date").reset_index(drop=True)
    
    # Convert Temperatures from Kelvin to Celsius and Fahrenheit
    temp_mean_c = merged["2m_temperature_mean"] - 273.15
    temp_max_c = merged["2m_temperature_max"] - 273.15
    temp_min_c = merged["2m_temperature_min"] - 273.15
    dew_mean_c = merged["2m_dewpoint_temperature_mean"] - 273.15
    
    # Relative humidity approximation via Magnus-Tetens formula
    # RH = 100 * (exp((17.625 * Td) / (243.04 + Td)) / exp((17.625 * T) / (243.04 + T)))
    sat_vp = np.exp((17.625 * temp_mean_c) / (243.04 + temp_mean_c))
    act_vp = np.exp((17.625 * dew_mean_c) / (243.04 + dew_mean_c))
    humidity_pct = np.clip(100.0 * (act_vp / (sat_vp + 1e-6)), 15.0, 99.0)
    
    # Wind speed magnitude sqrt(u^2 + v^2)
    wind_speed = np.sqrt(merged["10m_u_component_of_wind_mean"]**2 + merged["10m_v_component_of_wind_mean"]**2)
    
    # Clean output dataframe
    dates = merged["Date"]
    clean_df = pd.DataFrame({
        "timestamp": dates.dt.strftime("%Y-%m-%d %H:%M:%S"),
        "demand_mw": np.round(merged["Uttar Pradesh"].values, 1),
        "all_india_demand_mw": np.round(merged["Total"].values, 1),
        "region": "Uttar Pradesh (India)",
        "temperature_c": np.round(temp_mean_c.values, 1),
        "temperature_max_c": np.round(temp_max_c.values, 1),
        "temperature_f": np.round(temp_mean_c.values * 1.8 + 32.0, 1),
        "humidity_pct": np.round(humidity_pct.values, 1),
        "wind_speed_ms": np.round(wind_speed.values, 2),
        "solar_radiation_mean": np.round(merged["surface_solar_radiation_downwards_mean"].values / 3600.0, 1), # W/m^2
        "cloud_cover_pct": np.round(merged["total_cloud_cover_mean"].values * 100.0, 1),
        "day_of_week": dates.dt.dayofweek.values,
        "month": dates.dt.month.values,
        "year": dates.dt.year.values,
        "is_weekend": (dates.dt.dayofweek >= 5).astype(int)
    })
    
    out_csv = os.path.join(data_dir, "india_electricity_demand.csv")
    clean_df.to_csv(out_csv, index=False)
    print(f"Successfully compiled real Indian electricity dataset: {out_csv}")
    print(f"Total Rows: {len(clean_df)} | Period: {clean_df['timestamp'].iloc[0]} to {clean_df['timestamp'].iloc[-1]}")
    print("Columns:", clean_df.columns.tolist())
    print("\nSummary Statistics:")
    print(clean_df[["demand_mw", "temperature_c", "humidity_pct", "solar_radiation_mean"]].describe())
    return clean_df

if __name__ == "__main__":
    build_india_energy_dataset()
