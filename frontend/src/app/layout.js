import "./compiled-tailwind.css";
import Sidebar from "@/components/Sidebar";
import TopPowerBanner from "@/components/TopPowerBanner";
import { DownloadCloud } from "lucide-react";

export const metadata = {
  title: "GridPulse India — Live Electricity Demand & AI Power Forecast",
  description: "Real-time electricity tracking, peak demand alerts, and AI forecasting across Indian states using Grid-India data",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#FAF8F5] text-[#18181B] min-h-screen antialiased flex flex-col font-sans selection:bg-[#E4DCCF] selection:text-[#18181B]">
        {/* Simple & Friendly India Grid Banner */}
        <TopPowerBanner />

        {/* Main Application Layout */}
        <div className="flex-1 flex overflow-hidden">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto h-[calc(100vh-36px)] relative">
            {children}

            {/* Quick Export Report Button (Bottom Right) */}
            <div className="fixed bottom-5 right-6 z-40 hidden sm:block">
              <a
                href="http://127.0.0.1:8000/api/v1/forecast/csv"
                download
                className="flex items-center space-x-2 px-4 py-2.5 rounded-full bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-bold shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all border border-[#3F3F46]"
              >
                <DownloadCloud className="w-4 h-4 text-emerald-400" />
                <span>Download India Forecast (CSV)</span>
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
