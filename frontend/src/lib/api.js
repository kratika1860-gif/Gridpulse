/**
 * GridPulse AI API Client
 * Connects Next.js frontend to FastAPI backend.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

async function fetchJson(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API ${res.status}: ${errText}`);
    }
    return await res.json();
  } catch (err) {
    console.error(`Error requesting ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Overview
  getOverviewMetrics: () => fetchJson("/api/overview/metrics"),
  getOverviewCharts: () => fetchJson("/api/overview/charts"),

  // Forecast
  getForecast: (horizon = 24, model = "lstm", historyHours = 72) =>
    fetchJson(`/api/forecast/generate?horizon_hours=${horizon}&model_type=${model}&history_context_hours=${historyHours}`),
  getNovemberForecast: (model = "lstm", region = "UP") =>
    fetchJson(`/api/forecast/november?model_type=${model}&region=${region}`),

  // Time Series Analysis Laboratory
  getDecomposition: (period = 24) => fetchJson(`/api/analysis/decomposition?period=${period}`),
  getStationarity: () => fetchJson("/api/analysis/stationarity"),
  getAutocorrelation: (nlags = 48) => fetchJson(`/api/analysis/autocorrelation?nlags=${nlags}`),
  getDifferencing: () => fetchJson("/api/analysis/differencing"),

  // Model Comparison & LSTM Intelligence
  getModelComparison: () => fetchJson("/api/models/comparison"),
  getLSTMIntelligence: () => fetchJson("/api/models/lstm-intelligence"),
  trainLSTM: (payload) =>
    fetchJson("/api/models/train-lstm", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Alerts
  getCurrentAlerts: () => fetchJson("/api/alerts/current"),

  // Dataset Management
  getDatasetSummary: () => fetchJson("/api/datasets/summary"),
  getDatasetPreview: (limit = 50) => fetchJson(`/api/datasets/preview?limit=${limit}`),
  getDatasetSeries: (days = 14) => fetchJson(`/api/datasets/series?days=${days}`),
  uploadDataset: async (formData) => {
    const res = await fetch(`${API_BASE_URL}/api/datasets/upload`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(errText);
    }
    return await res.json();
  },
};
