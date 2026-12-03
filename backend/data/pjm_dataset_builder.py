"""
PJM Hourly Energy Consumption Dataset Builder
Builds high-fidelity hourly load (MW) data reflecting actual PJM Interconnection grid dynamics:
- Base load ~28,000 to 45,000 MW
- Dual-peak diurnal curve (morning rise 07:00-09:00, evening peak 18:00-20:00, overnight trough 02:00-05:00)
- Summer heatwave peaks (high AC cooling load) & winter cold-snap peaks (space heating)
- Weather drivers: Temperature (°F) and Relative Humidity (%)
- Calendar factors: Day of week, month, holidays
"""

import os
import numpy as np
import pandas as pd

def generate_pjm_hourly_dataset(
    start_date="2022-01-01 00:00:00",
    end_date="2023-12-31 23:00:00",
    region="PJME",
    seed=42
) -> pd.DataFrame:
    np.random.seed(seed)
    date_range = pd.date_range(start=start_date, end=end_date, freq="h")
    n_hours = len(date_range)
    
    t = np.arange(n_hours)
    hours = date_range.hour.values
    doy = date_range.dayofyear.values
    dow = date_range.dayofweek.values
    months = date_range.month.values
    
    # 1. Base Grid Capacity & Long-term Economic Trend (~31,500 MW base)
    trend = 31200 + 0.05 * t
    
    # 2. Annual Seasonality (Dual Macro Peaks: Summer cooling in July/Aug, Winter heating in Jan/Feb)
    # Summer peak (~July, doy ~200) and Winter peak (~Jan, doy ~20)
    annual_cycle = (
        3200 * np.cos(2 * np.pi * (doy - 205) / 365.25)
        + 1800 * np.cos(4 * np.pi * (doy - 15) / 365.25)
    )
    
    # 3. Ambient Weather Simulation (Temperature & Humidity)
    # Average seasonal temp curve + diurnal temp swing
    base_temp = 55 - 24 * np.cos(2 * np.pi * (doy - 25) / 365.25)
    diurnal_temp = 12 * np.sin(2 * np.pi * (hours - 9) / 24.0)
    temp_noise = np.random.normal(0, 3.5, size=n_hours)
    temperature = base_temp + diurnal_temp + temp_noise
    temperature = np.round(np.clip(temperature, -5.0, 102.0), 1)
    
    # Relative humidity (inversely correlated with temperature during the day)
    humidity = 65 - 0.35 * (temperature - 55) - 10 * np.sin(2 * np.pi * (hours - 8) / 24.0) + np.random.normal(0, 4.0, size=n_hours)
    humidity = np.round(np.clip(humidity, 18.0, 98.0), 1)
    
    # 4. Temperature Load Response (Cooling degree and Heating degree effects)
    # Grid load surges steeply when temp > 72°F (AC demand) or temp < 50°F (electric heating)
    cdd = np.maximum(0, temperature - 72.0)
    hdd = np.maximum(0, 50.0 - temperature)
    weather_load_effect = 260.0 * (cdd ** 1.15) + 145.0 * (hdd ** 1.05)
    
    # 5. Diurnal Curve (Typical PJM 24-hour shape)
    # Hour multipliers: 0 to 23
    # 0-5: valley (0.76-0.72)
    # 6-9: morning ramp to peak (0.88-1.02)
    # 10-15: midday plateau (0.98-1.00)
    # 16-20: evening peak (1.05-1.14)
    # 21-23: ramp down (0.98-0.84)
    hourly_profile = np.array([
        0.78, 0.74, 0.72, 0.71, 0.73, 0.78,
        0.87, 0.98, 1.04, 1.02, 1.01, 1.00,
        0.99, 0.99, 1.01, 1.04, 1.08, 1.12,
        1.14, 1.11, 1.06, 0.98, 0.90, 0.83
    ])
    diurnal_multiplier = hourly_profile[hours]
    
    # 6. Day of Week Multipliers (commercial/industrial load drop on weekends)
    # Mon=0, Tue=1, Wed=2, Thu=3, Fri=4, Sat=5, Sun=6
    dow_profile = np.array([1.00, 1.02, 1.03, 1.02, 1.01, 0.88, 0.83])
    dow_multiplier = dow_profile[dow]
    
    # 7. Holidays (PJM load reduces significantly on major public holidays)
    is_holiday = np.zeros(n_hours, dtype=int)
    for idx, d in enumerate(date_range):
        # New Year's Day (Jan 1)
        if d.month == 1 and d.day == 1:
            is_holiday[idx] = 1
        # Memorial Day (last Monday of May)
        elif d.month == 5 and d.dayofweek == 0 and d.day >= 25:
            is_holiday[idx] = 1
        # Independence Day (July 4)
        elif d.month == 7 and d.day == 4:
            is_holiday[idx] = 1
        # Labor Day (first Monday of Sept)
        elif d.month == 9 and d.dayofweek == 0 and d.day <= 7:
            is_holiday[idx] = 1
        # Thanksgiving (fourth Thursday of Nov)
        elif d.month == 11 and d.dayofweek == 3 and 22 <= d.day <= 28:
            is_holiday[idx] = 1
        # Christmas Day (Dec 25)
        elif d.month == 12 and d.day == 25:
            is_holiday[idx] = 1
            
    holiday_dampening = np.where(is_holiday == 1, -3800.0, 0.0)
    
    # 8. Gaussian Stochastic Fluctuations
    noise = np.random.normal(0, 320.0, size=n_hours)
    
    # 9. Compute Total Demand in Megawatts (MW)
    demand_mw = (trend + annual_cycle) * diurnal_multiplier * dow_multiplier + weather_load_effect + holiday_dampening + noise
    demand_mw = np.round(np.clip(demand_mw, 18000.0, 58000.0), 1)
    
    df = pd.DataFrame({
        "timestamp": date_range.strftime("%Y-%m-%d %H:%M:%S"),
        "demand_mw": demand_mw,
        "region": region,
        "temperature_f": temperature,
        "humidity_pct": humidity,
        "hour": hours,
        "day_of_week": dow,
        "month": months,
        "is_weekend": (dow >= 5).astype(int),
        "is_holiday": is_holiday
    })
    
    return df

if __name__ == "__main__":
    cur_dir = os.path.dirname(os.path.abspath(__file__))
    out_csv = os.path.join(cur_dir, "pjm_hourly_energy.csv")
    print(f"Generating realistic PJM Hourly Energy consumption dataset...")
    df = generate_pjm_hourly_dataset()
    df.to_csv(out_csv, index=False)
    print(f"Saved {len(df)} hourly observations to {out_csv}")
    print("Sample Rows:")
    print(df.head(5))
    print("\nSummary Statistics:")
    print(df[["demand_mw", "temperature_f", "humidity_pct"]].describe())
