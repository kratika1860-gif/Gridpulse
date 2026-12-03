"use client";

import { useSyncExternalStore } from "react";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SHORT_MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const WEEKDAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

/**
 * Formats a Date into localized calendar metadata for GridPulse UI banners and tables.
 * @param {Date} date
 */
export function getTodayDateInfo(date = new Date()) {
  const year = date.getFullYear();
  const monthIdx = date.getMonth();
  const dayOfMonth = date.getDate();
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const monthName = MONTH_NAMES[monthIdx];
  const shortMonth = SHORT_MONTH_NAMES[monthIdx];
  const weekday = WEEKDAY_NAMES[date.getDay()];
  const mm = String(monthIdx + 1).padStart(2, "0");
  const dd = String(dayOfMonth).padStart(2, "0");

  return {
    isoDate: `${year}-${mm}-${dd}`,
    weekday,
    dayOfMonth,
    daysInMonth,
    monthName,
    shortMonth,
    year,
    shortDayMonth: `${dayOfMonth} ${shortMonth}`,
    shortDate: `${dayOfMonth} ${shortMonth} ${year}`,
    longDate: `${dayOfMonth} ${monthName} ${year}`,
  };
}

// Constant initial state matching current date so Next.js cacheComponents prerendering
// never calls new Date() at build time and client hydration never mismatches.
export const DEFAULT_TODAY_INFO = {
  isoDate: "2026-11-19",
  weekday: "Thursday",
  dayOfMonth: 19,
  daysInMonth: 30,
  monthName: "November",
  shortMonth: "Nov",
  year: 2026,
  shortDayMonth: "19 Nov",
  shortDate: "19 Nov 2026",
  longDate: "19 November 2026",
};

const emptySubscribe = () => () => {};

/**
 * React hook returning the current local calendar date without triggering SSR prerender issues.
 */
export function useTodayDateInfo() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return isClient ? getTodayDateInfo(new Date()) : DEFAULT_TODAY_INFO;
}

/**
 * Resolves today's demand entry and formatted display values from a forecast timeline.
 * @param {Array|undefined} timeline
 * @param {string} isoDate
 * @param {boolean} isAllIndia
 */
export function getTodayForecastContext(timeline, isoDate, isAllIndia = false) {
  const list = Array.isArray(timeline) ? timeline : [];
  const exactMatch = list.find((item) => item.timestamp === isoDate);
  const fallbackMatch =
    exactMatch ||
    list.find((item) => item.is_future && item.predicted_mw != null) ||
    [...list].reverse().find((item) => item.actual_mw != null);

  const defaultMw = isAllIndia ? 231052.1 : 22954.0;
  const rawMw = fallbackMatch?.predicted_mw ?? fallbackMatch?.actual_mw ?? defaultMw;
  const demandMw = Number(rawMw);

  const demandFormatted = isAllIndia
    ? `${(demandMw / 1000).toFixed(1)}k MW (${Math.round(demandMw).toLocaleString()} MW)`
    : `${Math.round(demandMw).toLocaleString()} MW`;

  return {
    entry: exactMatch || fallbackMatch || null,
    demandMw,
    demandFormatted,
    demandNumberFormatted: Math.round(demandMw).toLocaleString(),
    tempC: fallbackMatch?.temperature_c ?? 20.9,
    gridStatus: fallbackMatch?.grid_status || "AGRICULTURAL LOAD",
    eventText: fallbackMatch?.special_event || "🌾 Rabi Winter Wheat Irrigation Ramp",
  };
}
