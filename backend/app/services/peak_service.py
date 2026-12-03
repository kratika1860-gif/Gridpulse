"""
Peak Demand Prediction, Anomaly Detection, and Alert Recommendation Engine.
Detects upcoming high-load grid emergencies and produces actionable demand-response directives.
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, List

class PeakDemandService:
    @staticmethod
    def analyze_peak_demand(
        forecast_df: pd.DataFrame,
        historical_series: pd.Series,
        region: str = "PJME"
    ) -> Dict[str, Any]:
        """
        Calculates peak load, hour of occurrence, percent surge above rolling baseline,
        and generates actionable demand management recommendations.
        """
        # Baseline is 7-day rolling median of recent historical observations
        recent_baseline = float(historical_series.iloc[-168:].median())
        p90 = float(historical_series.quantile(0.90))
        p96 = float(historical_series.quantile(0.96))
        
        peak_row = forecast_df.loc[forecast_df["predicted_mw"].idxmax()]
        peak_mw = float(peak_row["predicted_mw"])
        peak_time = str(peak_row["timestamp"])
        
        surge_pct = round(((peak_mw - recent_baseline) / recent_baseline) * 100.0, 1)
        
        # Determine Alert Level
        if peak_mw >= p96 or surge_pct >= 28.0:
            alert_level = "Critical"
            badge_color = "red"
            summary = f"CRITICAL GRID PEAK WARNING: Projected demand reaches {peak_mw:,.0f} MW (+{surge_pct}% vs baseline)."
        elif peak_mw >= p90 or surge_pct >= 18.0:
            alert_level = "Elevated"
            badge_color = "amber"
            summary = f"ELEVATED DEMAND ALERT: Projected demand reaches {peak_mw:,.0f} MW (+{surge_pct}% vs baseline)."
        else:
            alert_level = "Normal"
            badge_color = "emerald"
            summary = f"NORMAL OPERATING ENVELOPE: Projected peak load of {peak_mw:,.0f} MW is within typical operating tolerances."
            
        # Domain-driven recommendations
        recommendations = []
        if alert_level == "Critical":
            recommendations.extend([
                "Activate Tier-1 Industrial Demand Response: Curtail non-essential manufacturing loads between 16:00 and 20:00 (estimated ~550 MW reduction).",
                "Dispatch Quick-Start Peaking Generation: Pre-warm combustion turbines 45 minutes prior to peak window.",
                "Grid Interconnection Alert: Notify neighboring regional transmission organizations (NYISO & MISO) of contingency reserve sharing requirements.",
                "Automated EV Smart-Charging Throttling: Broadcast dynamic price spike signals to curtail residential level-2 charging stations."
            ])
        elif alert_level == "Elevated":
            recommendations.extend([
                "Shift Municipal Water Treatment and Pumping: Defer municipal water treatment pumping to off-peak night window (01:00-05:00).",
                "Commercial HVAC Pre-Cooling: Advise commercial properties to pre-cool facilities 2 hours prior to the peak window, then relax setpoints by 2°F.",
                "Battery Energy Storage System (BESS) Prep: Ensure regional battery storage facilities are at 100% state-of-charge by 14:00."
            ])
        else:
            recommendations.extend([
                "Grid conditions nominal. Base-load combined-cycle generation is sufficient.",
                "Favorable window for scheduled transmission substation maintenance during off-peak hours.",
                "Opportunity for renewable battery absorption during daytime solar peak."
            ])
            
        return {
            "region": region,
            "alert_level": alert_level,
            "badge_color": badge_color,
            "peak_mw": round(peak_mw, 1),
            "peak_timestamp": peak_time,
            "baseline_mw": round(recent_baseline, 1),
            "surge_pct": surge_pct,
            "summary": summary,
            "recommendations": recommendations,
            "thresholds": {
                "baseline_mw": round(recent_baseline, 1),
                "elevated_threshold_mw": round(p90, 1),
                "critical_threshold_mw": round(p96, 1)
            }
        }
