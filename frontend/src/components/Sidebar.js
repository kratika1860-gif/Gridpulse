"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  Activity,
  BarChart2,
  Cpu,
  AlertTriangle,
  Database,
  Settings,
  ChevronRight,
  Package,
  Sparkles,
  Zap,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Live India Tracker", href: "/", icon: LayoutDashboard, badge: "LIVE" },
  { label: "14-Day Demand Forecast", href: "/forecast", icon: TrendingUp },
  { label: "Power Trend Analysis", href: "/analysis", icon: Activity },
  { label: "AI Model Accuracy", href: "/models", icon: BarChart2, badge: "94.2%" },
  { label: "Neural Network Engine", href: "/lstm-intelligence", icon: Cpu },
  { label: "Peak Demand Alerts", href: "/alerts", icon: AlertTriangle },
  { label: "Data Sources & History", href: "/datasets", icon: Database },
  { label: "Grid Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#F3EFE6] text-[#27272A] flex flex-col border-r border-[#E5DFD3] shrink-0 h-full select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#E5DFD3] flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-[#18181B] text-white flex items-center justify-center font-black text-sm shadow-sm group-hover:scale-105 transition-transform">
            ⚡
          </div>
          <div>
            <div className="font-black text-[#18181B] text-base tracking-tight leading-none font-heading flex items-center space-x-1">
              <span>GridPulse India</span>
            </div>
            <div className="text-[10px] text-[#78716C] font-semibold tracking-wide mt-0.5">
              Smart Power Forecasting
            </div>
          </div>
        </Link>
        <span className="text-[10px] font-bold text-[#18181B] bg-[#E4DCCF] px-1.5 py-0.5 rounded border border-[#D5CAB9]">
          🇮🇳 India
        </span>
      </div>

      {/* Grid Status Pill */}
      <div className="mx-3 my-2.5 px-3 py-2 bg-white rounded-xl border border-[#E5DFD3] flex items-center justify-between shadow-2xs">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-bold text-[#18181B]">Power Grid Status</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="text-xs font-black text-[#18181B] font-mono">50.02 Hz</span>
          <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100 px-1 py-0.2 rounded">
            STABLE
          </span>
        </div>
      </div>

      {/* Navigation Links with Simple Plain-English Names */}
      <nav className="flex-1 px-2.5 py-1 space-y-0.5 overflow-y-auto">
        <div className="text-[10px] uppercase tracking-wider font-extrabold text-[#78716C] px-3 py-1 flex items-center justify-between">
          <span>DASHBOARDS</span>
          <span className="text-[9px] font-bold text-emerald-700">14 STATES</span>
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all group ${
                isActive
                  ? "bg-[#E4DCCF] text-[#18181B] shadow-2xs border border-[#D8CFBF]"
                  : "text-[#57534E] hover:text-[#18181B] hover:bg-[#ECE5D8]"
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                    isActive ? "text-[#18181B]" : "text-[#78716C]"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>

              <div className="flex items-center space-x-1.5 shrink-0 ml-1">
                {item.badge && (
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                    item.badge === "LIVE" ? "bg-emerald-100 text-emerald-900 border border-emerald-300" : "bg-white text-[#18181B] border border-[#D8CFBF]"
                  }`}>
                    {item.badge}
                  </span>
                )}
                <ChevronRight
                  className={`w-3.5 h-3.5 transition-transform ${
                    isActive
                      ? "text-[#18181B] translate-x-0.5"
                      : "text-transparent group-hover:text-[#A8A29E]"
                  }`}
                />
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Friendly Bottom Callout */}
      <div className="p-3 border-t border-[#E5DFD3] bg-[#EBE5D8] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
            🎯 94.2% AI ACCURACY
          </span>
          <span className="fun-badge bg-blue-100 text-blue-900 border border-blue-300">
            🇮🇳 REAL DATA
          </span>
        </div>

        <Link
          href="/forecast"
          className="w-full flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl bg-[#18181B] hover:bg-[#27272A] text-xs font-bold text-white shadow-sm transition-all"
        >
          <Zap className="w-3.5 h-3.5 text-amber-300" />
          <span>View 14-Day Forecast</span>
        </Link>
      </div>
    </aside>
  );
}
