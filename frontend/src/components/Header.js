"use client";

import { useState } from "react";
import { RefreshCw, Download, FileText, Layers, ExternalLink } from "lucide-react";

export default function Header({ title = "Live State Power Tracker", subtitle = "Real-time electricity consumption and 14-day AI forecast across Indian states" }) {
  const [selectedState, setSelectedState] = useState("UP");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      window.location.reload();
    }, 400);
  };

  return (
    <header className="bg-[#FAF8F5] border-b border-[#E8E2D9] px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between sticky top-0 z-20 gap-3">
      {/* Friendly Breadcrumbs and Title */}
      <div>
        <div className="flex items-center space-x-1.5 text-xs font-semibold text-[#78716C] tracking-wide">
          <span className="hover:text-[#18181B] transition-colors">Home</span>
          <span className="text-[#A8A29E]">&gt;</span>
          <span className="hover:text-[#18181B] transition-colors">States &amp; UTs</span>
          <span className="text-[#A8A29E]">&gt;</span>
          <span className="text-[#18181B] bg-[#EAE4D9] px-2.5 py-0.5 rounded-md font-bold text-xs inline-flex items-center space-x-1 border border-[#D8CFBF]">
            <span>🇮🇳</span>
            <span>Uttar Pradesh (UP)</span>
          </span>
        </div>

        <div className="mt-1">
          <h1 className="text-xl lg:text-2xl font-black text-[#18181B] tracking-tight font-heading">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-[#78716C] font-medium mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* State Switcher & Simple Action Buttons */}
      <div className="flex items-center flex-wrap gap-2.5">
        {/* State Selector */}
        <div className="flex items-center space-x-1.5 bg-white px-3 py-1.5 rounded-xl border border-[#D8CFBF] text-xs shadow-2xs font-medium">
          <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
          <span className="text-[#78716C] hidden md:inline">Select State:</span>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="bg-transparent font-bold text-[#18181B] focus:outline-none cursor-pointer text-xs"
          >
            <option value="UP">Uttar Pradesh (UP)</option>
            <option value="MH">Maharashtra (MH)</option>
            <option value="GJ">Gujarat (GJ)</option>
            <option value="TN">Tamil Nadu (TN)</option>
            <option value="ALL">All-India (National Total)</option>
          </select>
        </div>

        {/* Live Grid Frequency Indicator */}
        <div className="hidden lg:flex items-center space-x-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-emerald-900 font-bold">50.02 Hz Stable</span>
        </div>

        {/* Download CSV */}
        <a
          href="http://127.0.0.1:8000/api/v1/forecast/csv"
          download
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F4EFE6] text-xs font-bold text-[#18181B] border border-[#D8CFBF] transition-all shadow-2xs"
        >
          <Download className="w-3.5 h-3.5 text-emerald-700" />
          <span>Download CSV</span>
        </a>

        {/* API Docs */}
        <a
          href="http://127.0.0.1:8000/docs"
          target="_blank"
          rel="noreferrer"
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F4EFE6] text-xs font-bold text-[#2563EB] border border-[#D8CFBF] transition-all shadow-2xs"
        >
          <FileText className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>API Docs</span>
        </a>

        {/* Refresh */}
        <button
          onClick={handleRefresh}
          title="Refresh Data"
          className="p-2 rounded-xl bg-white hover:bg-[#F4EFE6] text-[#78716C] hover:text-[#18181B] border border-[#D8CFBF] transition-all shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-[#2563EB]" : ""}`} />
        </button>
      </div>
    </header>
  );
}
