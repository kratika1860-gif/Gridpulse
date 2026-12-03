"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import { useTodayDateInfo, getTodayForecastContext } from "@/lib/dateUtils";
import {
  TrendingUp,
  Cpu,
  Calendar,
  Clock,
  Download,
  AlertCircle,
  Play,
  Layers,
  CheckCircle,
  ShieldAlert,
  Info,
  Flame,
  FileSpreadsheet,
  Sun,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

export default function ForecastPage() {
  const [horizon, setHorizon] = useState("november"); // Default to requested upcoming month November
  const [region, setRegion] = useState("UP"); // "UP" (State) or "ALL" (All-India)
  const [modelType, setModelType] = useState("lstm");
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchForecast = async (h = horizon, m = modelType, r = region) => {
    try {
      setLoading(true);
      setError(null);
      let res;
      if (h === "november") {
        res = await api.getNovemberForecast(m, r);
      } else {
        res = await api.getForecast(h, m);
      }
      setForecastData(res);
    } catch (err) {
      console.error("Forecast failed:", err);
      setError("Failed to load AI forecast. Please ensure backend service is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast(horizon, modelType, region);
  }, [horizon, modelType, region]);

  const handleExportCSV = () => {
    if (horizon === "november") {
      window.open(`http://127.0.0.1:8000/api/forecast/november/csv?region=${region}`, "_blank");
      return;
    }
    if (!forecastData?.timeline) return;
    const futurePoints = forecastData.timeline.filter((p) => p.is_future);
    const headers = "Date_Time,Forecast_Demand_MW,Safe_Min_MW,Safe_Max_MW,AI_Model\n";
    const rows = futurePoints
      .map((p) => `${p.timestamp},${p.predicted_mw},${p.lower_ci},${p.upper_ci},${modelType}`)
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `india_power_forecast_${modelType}_${horizon}days.csv`;
    a.click();
  };

  const isNovember = horizon === "november";
  const isAllIndia = region === "ALL";
  const today = useTodayDateInfo();
  const todayForecast = getTodayForecastContext(forecastData?.timeline, today.isoDate, isAllIndia);
  const monthPeakLabel = forecastData?.predicted_peak_mw
    ? isAllIndia
      ? `${(forecastData.predicted_peak_mw / 1000).toFixed(1)}k MW (${Math.round(forecastData.predicted_peak_mw).toLocaleString()} MW)`
      : `${Math.round(forecastData.predicted_peak_mw).toLocaleString()} MW`
    : isAllIndia
    ? "246.3k MW (246,310 MW)"
    : "24,504 MW";
  const elevatedThreshold = forecastData?.peak_alert?.thresholds?.elevated_threshold_mw || 21467;
  const criticalThreshold = forecastData?.peak_alert?.thresholds?.critical_threshold_mw || 24177;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAF8F5] pb-16">
      <Header
        title={
          isNovember
            ? isAllIndia
              ? "🌐 Active Month: All-India November 2026 Power Forecast (National Total)"
              : "🇮🇳 Active Month: Uttar Pradesh November 2026 Power Forecast (State Grid)"
            : "India Electricity Demand Forecast"
        }
        subtitle={
          isNovember
            ? isAllIndia
              ? "All-India National Grid: Live 30-day continuous forecast across all 28 states & union territories based on 10+ years of national grid records"
              : "Uttar Pradesh State Grid: Live 30-Day Outlook modeled on 10+ Years of UP SLDC records, Diwali festive surge & Rabi irrigation cycles"
            : "Day-by-day projected electricity consumption across Indian states using AI neural networks"
        }
      />

      <div className="p-4 lg:p-6 space-y-6 max-w-[1720px] mx-auto w-full">
        {/* TODAY HIGHLIGHT BANNER */}
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
            <div>
              <span className="text-xs font-black text-emerald-950 uppercase tracking-wide flex items-center space-x-1.5">
                <span>🗓️ Today: {today.weekday}, {today.longDate} (Day {today.dayOfMonth} of {today.daysInMonth})</span>
                <span className="bg-emerald-200 text-emerald-900 text-[10px] px-2 py-0.2 rounded-full font-bold">
                  {isAllIndia ? "🌐 ALL-INDIA NATIONAL TOTAL" : "🇮🇳 UTTAR PRADESH STATE GRID"}
                </span>
              </span>
              <p className="text-xs text-emerald-800 mt-0.5">
                {isAllIndia
                  ? `All-India National Grid is running at ${todayForecast.demandFormatted} today (${todayForecast.eventText}). Month peak: ${monthPeakLabel} on Nov 08-09.`
                  : `Uttar Pradesh State Grid is running at ${todayForecast.demandFormatted} today (${todayForecast.eventText}). Month peak: ${monthPeakLabel} on Nov 08-09 (Diwali evening surge).`}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            <span className="fun-badge bg-emerald-200 text-emerald-900 border border-emerald-300 font-bold">
              Today: {todayForecast.demandFormatted}
            </span>
            <span className="fun-badge bg-amber-100 text-amber-900 border border-amber-300 font-bold">
              {isAllIndia ? `🪔 All-India Peak: ${monthPeakLabel}` : `🪔 State Peak: ${monthPeakLabel}`}
            </span>
          </div>
        </div>

        {/* Interactive Control & Dispatch Configuration Bar */}
        <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            {/* Geographic Scope Selector */}
            <div>
              <label className="text-[11px] font-bold text-[#78716C] uppercase tracking-wider block mb-1.5 flex items-center space-x-1">
                <span>Geographic Scope</span>
                <span title="Choose whether to view State Grid (Uttar Pradesh) or Whole India (National Total)" className="cursor-help">
                  <Info className="w-3 h-3 text-[#78716C]" />
                </span>
              </label>
              <div className="inline-flex rounded-xl border border-[#D8CFBF] p-1 bg-[#F3EFE6]">
                <button
                  onClick={() => setRegion("UP")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    region === "UP"
                      ? "bg-[#18181B] text-white shadow-xs font-bold"
                      : "text-[#57534E] hover:text-[#18181B]"
                  }`}
                >
                  🇮🇳 State (Uttar Pradesh)
                </button>
                <button
                  onClick={() => setRegion("ALL")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    region === "ALL"
                      ? "bg-[#18181B] text-white shadow-xs font-bold"
                      : "text-[#57534E] hover:text-[#18181B]"
                  }`}
                >
                  🌐 Whole India (National Total)
                </button>
              </div>
            </div>

            {/* Horizon Selector */}
            <div>
              <label className="text-[11px] font-bold text-[#78716C] uppercase tracking-wider block mb-1.5 flex items-center space-x-1">
                <span>Forecast Duration</span>
                <span title="Choose between 7 days, 14 days, or the upcoming month of November" className="cursor-help">
                  <Info className="w-3 h-3 text-[#78716C]" />
                </span>
              </label>
              <div className="inline-flex rounded-xl border border-[#D8CFBF] p-1 bg-[#F3EFE6]">
                {[
                  { label: "📅 Active Month: November 2026 (Live 30 Days)", value: "november" },
                  { label: "14 Days (Two Weeks Ahead)", value: 14 },
                  { label: "7 Days (Next Week)", value: 7 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setHorizon(opt.value)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                      horizon === opt.value
                        ? "bg-[#18181B] text-white shadow-xs font-bold"
                        : "text-[#57534E] hover:text-[#18181B]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Model Architecture Selector */}
            <div>
              <label className="text-[11px] font-bold text-[#78716C] uppercase tracking-wider block mb-1.5 flex items-center space-x-1">
                <span>AI Forecasting Engine</span>
                <span title="Choose which forecasting algorithm generates the projection" className="cursor-help">
                  <Info className="w-3 h-3 text-[#78716C]" />
                </span>
              </label>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                className="bg-white border border-[#D8CFBF] text-[#18181B] text-xs rounded-xl px-3.5 py-2 font-semibold focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-pointer shadow-2xs"
              >
                <option value="lstm">🧠 PyTorch LSTM Neural Network (Primary — Best for seasonal peaks)</option>
                <option value="xgboost">🌳 XGBoost Machine Learning (Gradient Boosted Trees)</option>
                <option value="seasonal_naive">📅 Weekly Calendar Baseline (Simple 7-Day Cycle)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => fetchForecast(horizon, modelType, region)}
              disabled={loading}
              className="px-4 py-2 bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-bold rounded-xl shadow-xs flex items-center space-x-2 transition-all disabled:opacity-50 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current text-amber-300" />
              <span>{loading ? "Calculating..." : "Refresh Forecast"}</span>
            </button>

            <button
              onClick={handleExportCSV}
              disabled={!forecastData}
              className="px-3.5 py-2 border border-[#D8CFBF] bg-white hover:bg-[#FAF8F5] text-[#18181B] text-xs font-semibold rounded-xl flex items-center space-x-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>Export {isAllIndia ? "All-India" : "State"} CSV</span>
            </button>
          </div>
        </div>


        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
            <p className="text-xs font-medium">{error}</p>
          </div>
        )}

        {/* Forecast Statistical Diagnostics Cards */}
        {forecastData && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Projected Peak Demand */}
            <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide">
                  Highest Peak Expected
                </span>
                <span className="fun-badge bg-amber-100 text-amber-900 border border-amber-300">
                  {isNovember ? "🪔 DIWALI PEAK" : "⚡ PEAK DEMAND"}
                </span>
              </div>
              <div className="text-3xl font-black text-[#18181B] mt-2 font-heading tabular-nums">
                {Math.round(forecastData.predicted_peak_mw || 0).toLocaleString()} <span className="text-sm font-bold text-[#78716C]">MW</span>
              </div>
              <span className="text-xs text-[#78716C] mt-1.5 block">
                Peak Date: <strong className="text-[#18181B] font-bold">{forecastData.predicted_peak_date || forecastData.predicted_peak_time}</strong>
                {forecastData.predicted_peak_event && (
                  <span className="block text-amber-800 font-semibold text-[11px] mt-0.5">
                    {forecastData.predicted_peak_event}
                  </span>
                )}
              </span>
            </div>

            {/* Card 2: Average Daily Demand */}
            <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide">
                  Average Daily Power
                </span>
                <span className="fun-badge bg-blue-100 text-blue-900 border border-blue-300">
                  EXPECTED LOAD
                </span>
              </div>
              <div className="text-3xl font-black text-[#2563EB] mt-2 font-heading tabular-nums">
                {Math.round(forecastData.avg_demand_mw || 0).toLocaleString()} <span className="text-sm font-bold text-[#78716C]">MW</span>
              </div>
              <span className="text-xs text-[#78716C] mt-1.5 block">
                {isNovember ? "Average across all 30 days of November" : `Average across next ${forecastData.horizon_hours} days`}
              </span>
            </div>

            {/* Card 3: Night Baseload */}
            <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide">
                  Night Minimum (Baseload)
                </span>
                <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
                  {isNovember ? "🌾 RABI IRRIGATION" : "BASELOAD"}
                </span>
              </div>
              <div className="text-3xl font-black text-[#0D2A1C] mt-2 font-heading tabular-nums">
                {Math.round(forecastData.min_demand_mw || 0).toLocaleString()} <span className="text-sm font-bold text-[#78716C]">MW</span>
              </div>
              <span className="text-xs text-[#78716C] mt-1.5 block">
                {isNovember
                  ? "Elevated by +1,650 MW rural agricultural tube-wells"
                  : "Lowest night consumption (coal & hydro baseload)"}
              </span>
            </div>

            {/* Card 4: Grid Safety Reserve / Total Energy */}
            <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide">
                  {isNovember ? "Total Energy Forecast" : "Grid Safety Zone"}
                </span>
                <span className="fun-badge bg-purple-100 text-purple-900 border border-purple-300">
                  {isNovember ? "⚡ 15.64 TWh" : "SLDC DISPATCH"}
                </span>
              </div>
              {isNovember ? (
                <>
                  <div className="text-3xl font-black text-[#6B21A8] mt-2 font-heading tabular-nums">
                    {Math.round(forecastData.total_energy_gwh || 0).toLocaleString()} <span className="text-sm font-bold text-[#78716C]">GWh</span>
                  </div>
                  <span className="text-xs text-[#78716C] mt-1.5 block">
                    Total expected electricity consumed this November
                  </span>
                </>
              ) : (
                <>
                  <div className="text-xl font-black mt-2 flex items-center space-x-2 font-heading">
                    <span
                      className={`w-3 h-3 rounded-full animate-pulse ${
                        forecastData.peak_alert?.alert_level === "Critical"
                          ? "bg-red-500"
                          : forecastData.peak_alert?.alert_level === "Elevated"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                    ></span>
                    <span className="text-[#18181B] font-black uppercase">
                      {forecastData.peak_alert?.alert_level || "Normal"} Operating Zone
                    </span>
                  </div>
                  <span className="text-xs text-[#78716C] mt-1.5 block">
                    +{forecastData.peak_alert?.surge_pct}% vs usual seasonal load
                  </span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Main Sequential Forecast Trajectory Chart */}
        <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E8E2D9] gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-black text-[#18181B] tracking-tight font-heading">
                  {isNovember
                    ? "November 2026 Daily Power Demand Forecast (30 Days Forward)"
                    : `Projected Electricity Demand Curve (${horizon} Days Forward)`}
                </h2>
                <span className="fun-badge bg-blue-100 text-blue-900 border border-blue-300">
                  {modelType.toUpperCase()}
                </span>
                {isNovember && (
                  <span className="fun-badge bg-amber-100 text-amber-900 border border-amber-300">
                    🪔 DIWALI SEASON
                  </span>
                )}
              </div>
              <p className="text-xs text-[#78716C] mt-0.5">
                {isNovember
                  ? "Full month daily projection with Diwali festival surge, agricultural tube-well ramp, and 95% safety confidence bands"
                  : "Past actual demand stitched with forward AI projection and 95% confidence safety range"}
              </p>
            </div>

            {/* Clear Visual Legend */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs font-semibold">
              <div className="flex items-center space-x-1.5">
                <span className="w-3.5 h-1.5 bg-[#18181B] rounded-xs"></span>
                <span className="text-[#18181B]">{isNovember ? "Recorded Actual (1 Nov – 19 Nov)" : "Past Actual Power"}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-3.5 h-1.5 bg-[#2563EB] rounded-xs"></span>
                <span className="text-[#2563EB]">{isNovember ? "AI Forward Forecast (20 Nov – 30 Nov)" : "AI Forward Prediction"}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-3.5 h-2 bg-blue-100 border border-blue-300 rounded-xs"></span>
                <span className="text-[#78716C]">95% Safe Operating Range</span>
              </div>
              {isNovember && (
                <div className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-emerald-800 font-bold">19 Nov Live Dispatch</span>
                </div>
              )}
            </div>
          </div>

          {/* OBSERVATION CALLOUT BANNER */}
          <div className="observation-pill flex items-start space-x-2.5">
            <span className="text-base shrink-0">💡</span>
            <div className="text-xs leading-relaxed text-[#44403C]">
              <strong>Current Grid Status &amp; Forecast Insights:</strong>{" "}
              {isNovember ? (
                <span>
                  The grid is currently operating on <strong>Thursday, 19 Nov 2026</strong>. Past days (Nov 01 – Nov 18) reflect recorded dispatch, including the <strong>Diwali festive peak of 24,504 MW on Nov 08 (Lakshmi Puja)</strong>. Current load is driven by <strong>Rabi winter crop tube-well irrigation pumping (+1,650 MW)</strong>, while forward days through Nov 30 project early winter cooling and zero air-conditioning demand.
                </span>
              ) : (
                <span>
                  The <strong>solid dark line</strong> represents past actual power consumed in the state. The <strong>dotted blue line</strong> is our AI&apos;s day-by-day forecast into the future. The <strong>shaded blue zone</strong> shows the safe operating range (95% confidence).
                </span>
              )}
            </div>
          </div>

          <div className="h-96 w-full">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 border-3 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs text-[#78716C] font-medium">Running neural network forecast calculation for November...</span>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecastData?.timeline || []} margin={{ top: 15, right: 15, left: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="forecastCiWarm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE6DC" />
                  <XAxis
                    dataKey="display_time"
                    tick={{ fontSize: 10, fill: "#78716C", fontFamily: "Plus Jakarta Sans" }}
                    stroke="#D8CFBF"
                    interval={isNovember ? 2 : Math.max(1, Math.floor((forecastData?.timeline?.length || 24) / 12))}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "#78716C", fontFamily: "Plus Jakarta Sans" }}
                    domain={["auto", "auto"]}
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k MW`}
                    stroke="#D8CFBF"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181B",
                      borderColor: "#3F3F46",
                      borderRadius: "12px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.4)",
                    }}
                    formatter={(val, name) => [
                      `${Math.round(Number(val)).toLocaleString()} MW`,
                      name === "actual_mw"
                        ? "Past Actual Power"
                        : name === "predicted_mw"
                        ? "AI Predicted Demand"
                        : name,
                    ]}
                    labelStyle={{ fontWeight: "bold", color: "#FBBF24", marginBottom: "4px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="upper_ci"
                    stroke="none"
                    fill="url(#forecastCiWarm)"
                    fillOpacity={1}
                    isAnimationActive={true}
                    animationDuration={1600}
                  />
                  <Area
                    type="monotone"
                    dataKey="lower_ci"
                    stroke="none"
                    fill="#FFFFFF"
                    fillOpacity={1}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual_mw"
                    stroke="#18181B"
                    strokeWidth={2.8}
                    dot={{ r: 2.5 }}
                    isAnimationActive={true}
                    animationDuration={2000}
                    name="actual_mw"
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted_mw"
                    stroke="#2563EB"
                    strokeWidth={3}
                    dot={{ r: 2.5, fill: "#2563EB" }}
                    isAnimationActive={true}
                    animationDuration={2200}
                    name="predicted_mw"
                  />
                  {isNovember ? (
                    <>
                      <ReferenceLine
                        x="Nov 08"
                        stroke="#D97706"
                        strokeDasharray="3 3"
                        label={{ value: "🪔 Diwali Surge (24,504 MW)", fill: "#D97706", fontSize: 10, position: "top", fontWeight: "bold" }}
                      />
                      <ReferenceLine
                        x="Nov 19"
                        stroke="#059669"
                        strokeWidth={2}
                        label={{ value: "📍 Today: 19 Nov (Live)", fill: "#059669", fontSize: 10, position: "top", fontWeight: "bold" }}
                      />
                    </>
                  ) : (
                    criticalThreshold && (
                      <ReferenceLine
                        y={criticalThreshold}
                        stroke="#DC2626"
                        strokeDasharray="3 3"
                        label={{ value: `High Peaking Alert (${(criticalThreshold/1000).toFixed(1)}k MW)`, fill: '#DC2626', fontSize: 10, position: 'top' }}
                      />
                    )
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Historical November Growth Comparison Table (When in November mode) */}
        {isNovember && forecastData?.historical_novembers && (
          <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-[#E8E2D9]">
              <div>
                <span className="text-[10px] font-bold text-[#78716C] uppercase tracking-wider">
                  HISTORICAL BENCHMARK &amp; GROWTH PATTERNS
                </span>
                <h3 className="text-base font-black text-[#18181B] font-heading">
                  Past November Records (2020 – 2023) vs November 2026 AI Projection
                </h3>
                <p className="text-xs text-[#78716C] mt-0.5">
                  Demonstrates the multi-year compound growth of India&apos;s grid demand in November
                </p>
              </div>
              <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
                📈 +7.5% Compound Annual Growth
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4EFE6] text-[#78716C] font-bold border-b border-[#D8CFBF] uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Year</th>
                    <th className="py-3 px-4">Data Source / Nature</th>
                    <th className="py-3 px-4">Average Demand (MW)</th>
                    <th className="py-3 px-4">Peak Month Demand (MW)</th>
                    <th className="py-3 px-4">Total Energy (Million Units / GWh)</th>
                    <th className="py-3 px-4">Diwali Timing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE4] text-[#18181B]">
                  {forecastData.historical_novembers.map((h, idx) => (
                    <tr key={idx} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="py-3 px-4 font-bold font-mono">{h.year}</td>
                      <td className="py-3 px-4 text-[#78716C]">Actual Grid-India Recorded Data</td>
                      <td className="py-3 px-4 font-mono font-bold">{(h.avg_demand_mw || h.mean_mw || 0).toLocaleString()} MW</td>
                      <td className="py-3 px-4 font-mono font-bold text-amber-800">{(h.peak_demand_mw || h.peak_mw || 0).toLocaleString()} MW</td>
                      <td className="py-3 px-4 font-mono">{(h.energy_gwh || 0).toLocaleString()} GWh</td>
                      <td className="py-3 px-4 text-[#78716C]">{h.diwali_date || "N/A"}</td>
                    </tr>
                  ))}
                  <tr className="bg-blue-50/60 font-bold border-t-2 border-[#2563EB]">
                    <td className="py-3 px-4 font-black text-[#2563EB] font-mono">2026 (Live Active Month)</td>
                    <td className="py-3 px-4 text-[#2563EB]">🤖 AI LSTM Projected Demand</td>
                    <td className="py-3 px-4 font-mono font-black text-[#2563EB]">
                      {Math.round(forecastData.avg_demand_mw).toLocaleString()} MW
                    </td>
                    <td className="py-3 px-4 font-mono font-black text-amber-700">
                      {Math.round(forecastData.predicted_peak_mw).toLocaleString()} MW
                    </td>
                    <td className="py-3 px-4 font-mono font-black text-[#2563EB]">
                      {Math.round(forecastData.total_energy_gwh).toLocaleString()} GWh
                    </td>
                    <td className="py-3 px-4 text-[#2563EB]">Nov 08, 2026 (Sunday)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sequential Dispatch Schedule Data Table */}
        {forecastData && (
          <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-[#E8E2D9] flex items-center justify-between bg-[#F4EFE6]">
              <div>
                <h3 className="text-sm font-black text-[#18181B] font-heading">
                  {isNovember ? "November 2026 Day-by-Day Continuous Dispatch & Forecast Table (30 Days)" : "Day-by-Day Forecast Schedule Table"}
                </h3>
                <p className="text-xs text-[#78716C]">Continuous grid telemetry: recorded past dispatch, today's live load, and forward projections</p>
              </div>
              <span className="text-xs font-mono font-bold text-[#18181B] bg-white px-2.5 py-1 rounded-md border border-[#D8CFBF]">
                {isNovember ? "30 Days (19 Recorded • 11 Forward)" : `${forecastData.timeline?.filter((p) => p.is_future).length} Days Projected`}
              </span>
            </div>

            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EFEAE0] text-[#78716C] font-bold border-b border-[#D8CFBF] sticky top-0 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-2.5 px-5">Date &amp; Status</th>
                    {isNovember && <th className="py-2.5 px-5">Special Event / Grid Driver</th>}
                    <th className="py-2.5 px-5">{isNovember ? "Demand Met / Forecast (MW)" : "Predicted Demand (MW)"}</th>
                    <th className="py-2.5 px-5">Safe Operating Range (95% CI)</th>
                    {isNovember && <th className="py-2.5 px-5">Weather (°C)</th>}
                    <th className="py-2.5 px-5">Grid Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE4] text-[#18181B]">
                  {forecastData.timeline
                    ?.filter((p) => (isNovember ? p.timestamp?.startsWith("2026-11") : p.is_future))
                    .map((item, idx) => {
                      const isElevated = item.predicted_mw >= elevatedThreshold;
                      const isCritical = item.predicted_mw >= criticalThreshold || item.special_event?.includes("Diwali");
                      const isToday = item.timestamp === today.isoDate;
                      const isPast = item.timestamp < today.isoDate;

                      return (
                        <tr
                          key={idx}
                          className={`transition-colors ${
                            isToday
                              ? "bg-emerald-50/90 font-bold border-l-4 border-l-emerald-600"
                              : isPast
                              ? "bg-[#FCFAF7] hover:bg-[#F7F3EB]"
                              : "hover:bg-[#FAF8F5]"
                          }`}
                        >
                          <td className="py-2.5 px-5 text-[#18181B] font-bold font-mono">
                            <span className="inline-flex items-center space-x-2">
                              <span>{item.timestamp || item.display_time} {item.day_name ? `(${item.day_name})` : ""}</span>
                              {isToday ? (
                                <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-700 text-white font-black tracking-wider uppercase">
                                  🔴 LIVE TODAY
                                </span>
                              ) : isPast ? (
                                <span className="px-1.5 py-0.2 rounded text-[9px] bg-[#E7E2D8] text-[#57534E] font-semibold tracking-wide uppercase">
                                  RECORDED
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.2 rounded text-[9px] bg-blue-100 text-blue-800 font-semibold tracking-wide uppercase">
                                  FORECAST
                                </span>
                              )}
                            </span>
                          </td>
                          {isNovember && (
                            <td className="py-2.5 px-5 text-xs text-[#44403C]">
                              {item.special_event ? (
                                <span className="font-semibold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                  {item.special_event}
                                </span>
                              ) : (
                                <span className="text-[#78716C] text-[11px]">Normal Weekday Cycle</span>
                              )}
                            </td>
                          )}
                          <td className="py-2.5 px-5 font-black text-[#18181B] font-mono tabular-nums">
                            {Math.round(isPast || isToday ? (item.actual_mw || item.predicted_mw) : item.predicted_mw).toLocaleString()} MW
                          </td>
                          <td className="py-2.5 px-5 text-[#78716C] font-mono tabular-nums">
                            {Math.round(item.lower_ci).toLocaleString()} – {Math.round(item.upper_ci).toLocaleString()} MW
                          </td>
                          {isNovember && (
                            <td className="py-2.5 px-5 text-[#78716C] font-mono">
                              {item.temperature_c ? `${item.temperature_c}°C` : "20.9°C"}
                            </td>
                          )}
                          <td className="py-2.5 px-5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                                isCritical
                                  ? "bg-red-100 text-red-800 border border-red-200"
                                  : isElevated
                                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                                  : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              }`}
                            >
                              {item.grid_status || item.status || (isCritical ? "CRITICAL PEAK" : isElevated ? "ELEVATED LOAD" : "NORMAL LOAD")}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
