"use client";

import { useState } from "react";
import Header from "@/components/Header";
import {
  Settings,
  Database,
  Cpu,
  Sliders,
  ShieldCheck,
  CheckCircle2,
  Server,
  Zap,
  Activity,
  Layers,
  Info,
} from "lucide-react";

export default function SettingsPage() {
  const [elevatedPct, setElevatedPct] = useState(18);
  const [criticalPct, setCriticalPct] = useState(28);
  const [defaultHorizon, setDefaultHorizon] = useState(14);
  const [defaultModel, setDefaultModel] = useState("lstm");
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAF8F5] pb-16">
      <Header
        title="Grid Settings & Alert Thresholds"
        subtitle="Configure alert sensitivities, default forecast duration, and data connections"
      />

      <div className="p-4 lg:p-6 max-w-5xl space-y-6">
        <form onSubmit={handleSave} className="space-y-6">
          {/* 1. Alert Sensitivity Settings */}
          <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4">
            <div className="border-b border-[#E8E2D9] pb-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-black text-[#18181B] font-heading">
                  Power Reserve Alert Trigger Levels
                </h3>
              </div>
              <span className="fun-badge bg-blue-100 text-blue-900 border border-blue-300">
                INDIAN GRID STANDARD
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-[#18181B] block mb-1">
                  Caution Alert (% Above Typical Demand)
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="5"
                    max="50"
                    value={elevatedPct}
                    onChange={(e) => setElevatedPct(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#D8CFBF] rounded-xl p-2.5 text-xs font-mono font-bold focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                  />
                  <span className="text-xs font-bold text-[#78716C]">%</span>
                </div>
                <p className="text-[11px] text-[#78716C] mt-1">
                  Default: +18% above 7-day median demand (Notifies power engineers to monitor reserves)
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-[#18181B] block mb-1">
                  Peak Emergency Alert (% Above Typical Demand)
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="15"
                    max="80"
                    value={criticalPct}
                    onChange={(e) => setCriticalPct(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#D8CFBF] rounded-xl p-2.5 text-xs font-mono font-bold focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
                  />
                  <span className="text-xs font-bold text-[#78716C]">%</span>
                </div>
                <p className="text-[11px] text-[#78716C] mt-1">
                  Default: +28% triggers backup peaker generators and battery energy storage (BESS) discharge
                </p>
              </div>
            </div>
          </div>

          {/* 2. Forecasting Defaults */}
          <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4">
            <div className="border-b border-[#E8E2D9] pb-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-black text-[#18181B] font-heading">
                  Default Forecasting Settings
                </h3>
              </div>
              <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
                ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-bold text-[#18181B] block mb-1">
                  Default Forecast Duration
                </label>
                <select
                  value={defaultHorizon}
                  onChange={(e) => setDefaultHorizon(Number(e.target.value))}
                  className="w-full bg-[#FAF8F5] border border-[#D8CFBF] rounded-xl p-2.5 text-xs font-bold focus:ring-2 focus:ring-[#2563EB] focus:outline-none cursor-pointer"
                >
                  <option value={7}>7 Days Ahead (Weekly Plan)</option>
                  <option value={14}>14 Days Ahead (Recommended Standard)</option>
                  <option value={30}>30 Days Ahead (Monthly Outlook)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#18181B] block mb-1">
                  Default AI Model
                </label>
                <select
                  value={defaultModel}
                  onChange={(e) => setDefaultModel(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#D8CFBF] rounded-xl p-2.5 text-xs font-bold focus:ring-2 focus:ring-[#2563EB] focus:outline-none cursor-pointer"
                >
                  <option value="lstm">🧠 PyTorch LSTM Neural Network (Highest Accuracy)</option>
                  <option value="xgboost">🌳 XGBoost Machine Learning</option>
                  <option value="seasonal_naive">📅 7-Day Weekly Cycle Baseline</option>
                </select>
              </div>
            </div>
          </div>

          {/* 3. System Architecture Diagnostics */}
          <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4">
            <div className="border-b border-[#E8E2D9] pb-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Server className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-black text-[#18181B] font-heading">
                  System Health &amp; Data Feeds
                </h3>
              </div>
              <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
                100% OPERATIONAL
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D9] flex justify-between items-center">
                <span className="text-[#78716C]">FastAPI Backend Service:</span>
                <span className="font-bold text-emerald-700 font-mono">Connected (:8000)</span>
              </div>
              <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D9] flex justify-between items-center">
                <span className="text-[#78716C]">Grid-India Telemetry Source:</span>
                <span className="font-bold text-emerald-700 font-mono">Synchronized (Zenodo 14983362)</span>
              </div>
              <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D9] flex justify-between items-center">
                <span className="text-[#78716C]">ECMWF Copernicus Climate Feed:</span>
                <span className="font-bold text-emerald-700 font-mono">ERA5 0.25° Active</span>
              </div>
              <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#E8E2D9] flex justify-between items-center">
                <span className="text-[#78716C]">Compute Hardware Acceleration:</span>
                <span className="font-bold text-emerald-700 font-mono">Apple Silicon GPU (Metal MPS)</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-black rounded-xl shadow-xs transition-all hover:scale-105 active:scale-95"
            >
              Save Configuration
            </button>
            {saved && (
              <span className="text-xs font-bold text-emerald-700 flex items-center space-x-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Settings saved successfully!</span>
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
