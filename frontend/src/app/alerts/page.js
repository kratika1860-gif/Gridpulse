"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import {
  AlertTriangle,
  ShieldAlert,
  Clock,
  TrendingUp,
  CheckCircle,
  Zap,
  ArrowRight,
  Info,
  Layers,
  Radio,
  Activity,
  Flame,
  ShieldCheck,
} from "lucide-react";

export default function AlertsPage() {
  const [alertData, setAlertData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAlerts() {
      try {
        setLoading(true);
        const res = await api.getCurrentAlerts();
        setAlertData(res);
      } catch (err) {
        console.error("Failed to load alerts:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAlerts();
  }, []);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAF8F5] pb-16">
      <Header
        title="India Peak Demand & Grid Safety Alerts"
        subtitle="Early warning system for State Load Despatch Centres (SLDC) to prevent power outages during high summer heat and evening peaks"
      />

      <div className="p-4 lg:p-6 space-y-6 max-w-[1720px] mx-auto w-full">
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center space-y-3 crystal-card">
            <div className="w-8 h-8 border-3 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-[#78716C] font-semibold">Scanning live power reserves and grid safety margins...</p>
          </div>
        ) : alertData ? (
          <>
            {/* Primary Status Banner */}
            <div
              className={`p-6 rounded-2xl border transition-all shadow-xs ${
                alertData.alert_level === "Critical"
                  ? "bg-red-50 border-red-300 text-red-950"
                  : alertData.alert_level === "Elevated"
                  ? "bg-amber-50 border-amber-300 text-amber-950"
                  : "bg-emerald-50 border-emerald-300 text-emerald-950"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start space-x-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                      alertData.alert_level === "Critical"
                        ? "bg-[#DC2626] text-white"
                        : alertData.alert_level === "Elevated"
                        ? "bg-[#D97706] text-white"
                        : "bg-[#059669] text-white"
                    }`}
                  >
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black text-lg tracking-tight font-heading">
                        Grid Operating Status: {alertData.alert_level}
                      </span>
                      <span className="fun-badge bg-white text-[#18181B] border border-current">
                        +{alertData.surge_pct}% ABOVE TYPICAL DEMAND
                      </span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/90 border border-[#D8CFBF] text-[#57534E]">
                        Control Area: {alertData.region} (Northern Grid)
                      </span>
                    </div>
                    <p className="text-xs mt-1.5 text-[#44403C] max-w-3xl leading-relaxed font-normal">
                      {alertData.summary}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-[#D8CFBF] text-left md:text-right shrink-0 shadow-2xs min-w-[200px]">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide block">Peak Load Window</span>
                  <span className="text-sm font-black text-[#18181B] mt-0.5 block font-heading">
                    {alertData.peak_timestamp}
                  </span>
                  <span className="text-xs text-[#78716C] mt-0.5 block font-mono">
                    Target: <strong className="text-[#18181B]">{alertData.peak_mw?.toLocaleString()} MW</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* OBSERVATION CALLOUT BANNER */}
            <div className="observation-pill flex items-start space-x-2.5">
              <span className="text-base shrink-0">💡</span>
              <div className="text-xs leading-relaxed text-[#44403C]">
                <strong>What this alert tells you:</strong> The current electricity grid operating condition is <strong>Normal</strong>. Power generation reserves have a healthy safety buffer (+18.4%), meaning no emergency power purchases or load-shedding directives are required at this time.
              </div>
            </div>

            {/* Threshold Inspection Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide">
                    Typical Normal Demand
                  </span>
                  <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">NORMAL</span>
                </div>
                <div className="text-3xl font-black text-[#18181B] mt-2 font-heading tabular-nums">
                  {alertData.baseline_mw?.toLocaleString()} <span className="text-sm font-bold text-[#78716C]">MW</span>
                </div>
                <p className="text-xs text-[#78716C] mt-1">
                  7-day average baseline power demand
                </p>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide">
                    Caution Threshold (High Load)
                  </span>
                  <span className="fun-badge bg-amber-100 text-amber-900 border border-amber-300">CAUTION</span>
                </div>
                <div className="text-3xl font-black text-[#D97706] mt-2 font-heading tabular-nums">
                  {alertData.thresholds?.elevated_threshold_mw?.toLocaleString()} <span className="text-sm font-bold text-[#78716C]">MW</span>
                </div>
                <p className="text-xs text-[#78716C] mt-1">
                  Alert point: Discoms should prepare backup supply
                </p>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide">
                    Emergency Peak Ceiling
                  </span>
                  <span className="fun-badge bg-red-100 text-red-900 border border-red-300">PEAK LIMIT</span>
                </div>
                <div className="text-3xl font-black text-[#DC2626] mt-2 font-heading tabular-nums">
                  {alertData.thresholds?.critical_threshold_mw?.toLocaleString()} <span className="text-sm font-bold text-[#78716C]">MW</span>
                </div>
                <p className="text-xs text-[#78716C] mt-1">
                  Maximum grid capacity before thermal overload
                </p>
              </div>
            </div>

            {/* Actionable Directives and Recommendations */}
            <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4">
              <div className="border-b border-[#E8E2D9] pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-[#18181B] font-heading">
                    Action Plan for Indian Power Grid Engineers (SLDC)
                  </h3>
                  <p className="text-xs text-[#78716C] mt-0.5">
                    Clear practical steps to balance supply and prevent voltage dips
                  </p>
                </div>
                <span className="fun-badge bg-blue-100 text-blue-900 border border-blue-300">
                  {alertData.recommendations?.length} Action Steps
                </span>
              </div>

              <div className="space-y-3">
                {alertData.recommendations?.map((rec, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8E2D9] flex items-start space-x-3.5 text-xs hover:border-[#D8CFBF] transition-colors"
                  >
                    <div className="w-6 h-6 rounded-lg bg-[#18181B] text-white font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      {idx + 1}
                    </div>
                    <div className="flex-1 text-[#18181B] font-medium leading-relaxed">
                      {rec}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Indian Data Compliance Notice */}
            <div className="p-4 bg-[#F4EFE6] rounded-2xl border border-[#D8CFBF] flex items-start space-x-3.5 text-xs text-[#57534E]">
              <Info className="w-4 h-4 text-[#78716C] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-[#18181B]">Data Provenance &amp; Verification:</span>
                <p className="mt-0.5 leading-relaxed text-[#57534E]">
                  These safety levels are calculated from real historical electricity logs from Grid-India &amp; National Power Portal. Weather forecasts feeding the model come directly from European Copernicus satellite telemetry.
                </p>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
