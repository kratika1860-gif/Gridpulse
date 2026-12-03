"""
Time Series Analysis Laboratory Service.
Performs:
1. STL & Classical Decomposition
2. Augmented Dickey-Fuller (ADF) Stationarity Testing with academic interpretation
3. ACF & PACF Calculation with 95% Confidence Intervals
4. Differencing Analysis (Original vs 1st-order diff vs Seasonal diff)
Adapts seamlessly to both Daily ('D') and Hourly ('h') series.
"""

import numpy as np
import pandas as pd
from statsmodels.tsa.seasonal import seasonal_decompose, STL
from statsmodels.tsa.stattools import adfuller, acf, pacf
from typing import Dict, Any, List

class TimeSeriesAnalysisService:
    @staticmethod
    def get_decomposition(series: pd.Series, period: int = None, model: str = "additive") -> Dict[str, Any]:
        """
        Calculates time series decomposition into Trend, Seasonality, and Residual components.
        Automatically sets seasonal period (7 for daily, 24 for hourly) if not explicitly set.
        """
        clean_series = series.dropna()
        delta_hours = 24.0
        if len(clean_series) > 1:
            delta_hours = pd.Series(clean_series.index[1:] - clean_series.index[:-1]).dt.total_seconds().median() / 3600.0

        is_daily = delta_hours >= 12.0
        if period is None or period == 24 and is_daily:
            period = 7 if is_daily else 24

        # Take a representative window
        window_size = min(len(clean_series), 365 if is_daily else 672)
        window = clean_series.iloc[-window_size:].copy()
        
        stl = STL(window, period=period, seasonal=13)
        res = stl.fit()
        
        var_resid = float(np.var(res.resid))
        var_trend_resid = float(np.var(res.trend + res.resid))
        var_season_resid = float(np.var(res.seasonal + res.resid))
        
        trend_strength = max(0.0, 1.0 - (var_resid / (var_trend_resid + 1e-9)))
        seasonal_strength = max(0.0, 1.0 - (var_resid / (var_season_resid + 1e-9)))
        
        # Prepare points for frontend display (sample last 90 days for daily, or 168 hours for hourly)
        plot_size = min(len(window), 90 if is_daily else 168)
        plot_window = window.iloc[-plot_size:]
        plot_trend = res.trend.iloc[-plot_size:]
        plot_seasonal = res.seasonal.iloc[-plot_size:]
        plot_resid = res.resid.iloc[-plot_size:]
        
        points = []
        for dt in plot_window.index:
            points.append({
                "timestamp": dt.strftime("%Y-%m-%d" if is_daily else "%Y-%m-%d %H:%M"),
                "observed": round(float(plot_window.loc[dt]), 1),
                "trend": round(float(plot_trend.loc[dt]), 1),
                "seasonal": round(float(plot_seasonal.loc[dt]), 1),
                "residual": round(float(plot_resid.loc[dt]), 1)
            })
            
        return {
            "period": period,
            "frequency": "Daily (Weekly Seasonality: 7 days)" if is_daily else "Hourly (Daily Seasonality: 24 hours)",
            "trend_strength": round(trend_strength, 4),
            "seasonal_strength": round(seasonal_strength, 4),
            "points": points
        }

    @staticmethod
    def test_stationarity_adf(series: pd.Series) -> Dict[str, Any]:
        """
        Runs the Augmented Dickey-Fuller (ADF) test.
        H0: The series has a unit root (is non-stationary).
        H1: The series is stationary.
        """
        clean_series = series.dropna()
        result = adfuller(clean_series, autolag="AIC")
        
        stat = float(result[0])
        p_val = float(result[1])
        lags = int(result[2])
        n_obs = int(result[3])
        crit_vals = {k: round(float(v), 3) for k, v in result[4].items()}
        
        is_stationary = p_val < 0.05
        
        if is_stationary:
            interpretation = (
                f"The p-value ({p_val:.4f}) is strictly below the 0.05 significance threshold. "
                f"We reject the null hypothesis (H0). The electricity demand series is stationary, "
                f"indicating stable mean and variance over time."
            )
        else:
            interpretation = (
                f"The p-value ({p_val:.4f}) exceeds the 0.05 significance threshold. "
                f"We fail to reject the null hypothesis (H0). The series contains a unit root (non-stationary) "
                f"due to underlying long-term growth trends and multi-period seasonality. Differencing (d=1) is recommended."
            )
            
        return {
            "test_name": "Augmented Dickey-Fuller (ADF) Test",
            "test_statistic": round(stat, 4),
            "p_value": round(p_val, 6),
            "lags_used": lags,
            "observations": n_obs,
            "critical_values": crit_vals,
            "is_stationary": is_stationary,
            "interpretation": interpretation
        }

    @staticmethod
    def compute_acf_pacf(series: pd.Series, nlags: int = 40) -> Dict[str, Any]:
        """
        Calculates Autocorrelation (ACF) and Partial Autocorrelation (PACF) values
        along with Bartlett 95% confidence intervals (+/- 1.96 / sqrt(N)).
        """
        clean_series = series.dropna()
        n = len(clean_series)
        conf_band = round(1.96 / np.sqrt(n), 4)
        
        acf_vals, _ = acf(clean_series, nlags=nlags, alpha=0.05)
        pacf_vals, _ = pacf(clean_series, nlags=nlags, alpha=0.05)
        
        lags_data = []
        for i in range(nlags + 1):
            lags_data.append({
                "lag": i,
                "acf": round(float(acf_vals[i]), 4),
                "pacf": round(float(pacf_vals[i]), 4),
                "upper_ci": conf_band,
                "lower_ci": -conf_band
            })
            
        return {
            "nlags": nlags,
            "confidence_threshold": conf_band,
            "lags": lags_data
        }

    @staticmethod
    def analyze_differencing(series: pd.Series, seasonal_period: int = None) -> Dict[str, Any]:
        """
        Compares Original Series, First-order differenced series (d=1),
        and seasonal differenced series.
        """
        clean_series = series.dropna()
        delta_hours = 24.0
        if len(clean_series) > 1:
            delta_hours = pd.Series(clean_series.index[1:] - clean_series.index[:-1]).dt.total_seconds().median() / 3600.0
        is_daily = delta_hours >= 12.0
        
        if seasonal_period is None:
            seasonal_period = 7 if is_daily else 24

        plot_size = min(len(clean_series), 90 if is_daily else 168)
        raw_tail = clean_series.iloc[-plot_size:].copy()
        
        # 1st order diff
        diff_1 = clean_series.diff(1).dropna()
        diff_1_adf = adfuller(diff_1, autolag="AIC")
        diff_1_tail = diff_1.iloc[-plot_size:].copy()
        
        # Seasonal diff
        diff_s = clean_series.diff(seasonal_period).dropna()
        diff_s_adf = adfuller(diff_s, autolag="AIC")
        diff_s_tail = diff_s.iloc[-plot_size:].copy()
        
        points = []
        common_idx = raw_tail.index
        for dt in common_idx:
            points.append({
                "timestamp": dt.strftime("%Y-%m-%d" if is_daily else "%Y-%m-%d %H:%M"),
                "original": round(float(raw_tail.loc[dt]), 1) if dt in raw_tail.index else None,
                "first_diff": round(float(diff_1_tail.loc[dt]), 1) if dt in diff_1_tail.index else None,
                "seasonal_diff": round(float(diff_s_tail.loc[dt]), 1) if dt in diff_s_tail.index else None,
            })
            
        return {
            "seasonal_period": seasonal_period,
            "original_adf": {
                "stat": round(float(adfuller(clean_series, autolag="AIC")[0]), 3),
                "p_value": round(float(adfuller(clean_series, autolag="AIC")[1]), 4)
            },
            "first_diff_adf": {
                "stat": round(float(diff_1_adf[0]), 3),
                "p_value": round(float(diff_1_adf[1]), 6),
                "is_stationary": bool(diff_1_adf[1] < 0.05)
            },
            "seasonal_diff_adf": {
                "stat": round(float(diff_s_adf[0]), 3),
                "p_value": round(float(diff_s_adf[1]), 6),
                "is_stationary": bool(diff_s_adf[1] < 0.05)
            },
            "points": points
        }
