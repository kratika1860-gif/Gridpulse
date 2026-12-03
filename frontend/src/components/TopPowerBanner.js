"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTodayDateInfo } from "@/lib/dateUtils";

/**
 * Global top status bar showing the current date and active monthly forecast window.
 */
export default function TopPowerBanner() {
  const today = useTodayDateInfo();

  return (
    <div className="bg-[#0D2A1C] text-emerald-100 text-xs py-2 px-4 text-center font-medium flex items-center justify-center space-x-2 shrink-0 z-30 shadow-xs">
      <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
      <span>
        🇮🇳 <strong>India Power Pulse:</strong> Today is <strong>{today.shortDate}</strong> • Full {today.monthName} {today.year} Month Forecast Active (1 {today.shortMonth} – {today.daysInMonth} {today.shortMonth})
      </span>
      <span className="hidden sm:inline text-emerald-300">•</span>
      <Link href="/forecast" className="underline font-bold text-white hover:text-emerald-200 inline-flex items-center space-x-1">
        <span>View 30-Day {today.monthName} Forecast</span>
        <ArrowRight className="w-3 h-3 ml-0.5" />
      </Link>
    </div>
  );
}

