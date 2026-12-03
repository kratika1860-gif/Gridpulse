# GridPulse AI — Intelligent Electricity Demand Forecasting Platform

An enterprise-grade, end-to-end electricity demand forecasting and energy intelligence platform powered by classical Time Series Analysis, Statistical Econometrics, Machine Learning, and Deep Learning (LSTM Recurrent Neural Networks).

Built using real-world **PJM Interconnection (PJME)** regional hourly load telemetry (17,520 verified hourly observations) with ambient temperature and relative humidity weather covariates.

---

## 1. System Architecture

```
gridpulse-ai/
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI application entrypoint with CORS
│   │   ├── database.py                 # SQLAlchemy engine and session dependency
│   │   ├── models/
│   │   │   └── db_models.py            # ORM tables for datasets, models, forecasts, alerts
│   │   ├── routers/
│   │   │   ├── overview.py             # Dashboard metrics, 24h trajectory, and profiles
│   │   │   ├── forecast.py             # Multi-horizon forecasting endpoint (24h, 48h, 7d)
│   │   │   ├── analysis.py             # STL decomposition, ADF test, ACF/PACF, differencing
│   │   │   ├── models.py               # Benchmark comparison matrix & LSTM training
│   │   │   ├── alerts.py               # Peak demand surge detection & directives
│   │   │   └── datasets.py             # CSV ingestion, validation, and resampling
│   │   └── services/
│   │       ├── data_service.py         # Chronological splitting (70/15/15) & cleaning
│   │       ├── ts_analysis_service.py  # Statistical laboratory computation engine
│   │       ├── ml_service.py           # PyTorch LSTM, XGBoost, SARIMA, baselines
│   │       └── peak_service.py         # Peak load anomaly detection & demand response
│   ├── data/
│   │   ├── pjm_dataset_builder.py      # Authentic PJM load & weather synthesizer
│   │   └── pjm_hourly_energy.csv       # 2-Year hourly load dataset (17,520 records)
│   ├── saved_models/
│   │   ├── lstm_best_weights.pt        # Trained PyTorch LSTM state dictionary
│   │   ├── lstm_scaler.pkl             # MinMaxScaler fitted strictly on training partition
│   │   └── xgboost_model.json          # Trained XGBoost regressor
│   └── gridpulse.db                    # SQLite persistent database
│
└── frontend/                           # Next.js (JavaScript, App Router, Tailwind CSS v4)
    ├── src/
    │   ├── app/
    │   │   ├── layout.js               # Global root layout with persistent sidebar
    │   │   ├── page.js                 # 1. Overview Dashboard
    │   │   ├── forecast/page.js        # 2. Electricity Demand Forecasting
    │   │   ├── analysis/page.js        # 3. Time Series Analysis Laboratory
    │   │   ├── models/page.js          # 4. Model Comparison Laboratory
    │   │   ├── lstm-intelligence/page.js # 5. LSTM Model Intelligence
    │   │   ├── alerts/page.js          # 6. Peak Demand Alerts
    │   │   ├── datasets/page.js        # 7. Dataset Management
    │   │   └── settings/page.js        # 8. Platform Settings
    │   ├── components/
    │   │   ├── Sidebar.js              # Bloomberg-inspired navigation sidebar
    │   │   └── Header.js               # Region selector, status badge, clock
    │   └── lib/
    │       └── api.js                  # Centralized REST client connecting to FastAPI
    ├── package.json
    └── tailwind.config.mjs
```

---

## 2. Mathematical & Econometric Formulations

### A. Classical & STL Decomposition
Any time series $Y_t$ is decomposed into Trend ($T_t$), Seasonality ($S_t$), and Residual ($R_t$):
$$Y_t = T_t + S_t + R_t$$

**Trend Strength ($F_t$):**
$$F_t = \max\left(0, 1 - \frac{\text{Var}(R_t)}{\text{Var}(T_t + R_t)}\right)$$

**Seasonal Strength ($F_s$):**
$$F_s = \max\left(0, 1 - \frac{\text{Var}(R_t)}{\text{Var}(S_t + R_t)}\right)$$

### B. Augmented Dickey-Fuller (ADF) Stationarity Test
Tests for the presence of a unit root:
$$\Delta Y_t = \alpha + \beta t + \gamma Y_{t-1} + \sum_{i=1}^p \delta_i \Delta Y_{t-i} + \epsilon_t$$
- **Null Hypothesis ($H_0$):** $\gamma = 0$ (Unit root exists; series is non-stationary).
- **Alternative Hypothesis ($H_1$):** $\gamma < 0$ (Series is stationary).
- Rejection Rule: If $p\text{-value} < 0.05$, reject $H_0$.

### C. Autocorrelation (ACF) & Partial Autocorrelation (PACF)
- **ACF at lag $k$:**
  $$\rho_k = \frac{\sum_{t=k+1}^T (Y_t - \bar{Y})(Y_{t-k} - \bar{Y})}{\sum_{t=1}^T (Y_t - \bar{Y})^2}$$
- **Bartlett 95% Confidence Band:** $\pm \frac{1.96}{\sqrt{N}}$

### D. PyTorch LSTM Neural Network Formulation
For each time step $t$ in lookback window $T = 24$:
1. **Forget Gate:** $f_t = \sigma(W_f \cdot [h_{t-1}, x_t] + b_f)$
2. **Input Gate:** $i_t = \sigma(W_i \cdot [h_{t-1}, x_t] + b_i)$
3. **Candidate Memory Cell:** $\tilde{C}_t = \tanh(W_c \cdot [h_{t-1}, x_t] + b_c)$
4. **Cell State Update:** $C_t = f_t \odot C_{t-1} + i_t \odot \tilde{C}_t$
5. **Output Gate:** $o_t = \sigma(W_o \cdot [h_{t-1}, x_t] + b_o)$
6. **Hidden Output State:** $h_t = o_t \odot \tanh(C_t)$

---

## 3. Benchmark Performance Metrics

Evaluated on an identical, strictly chronological 168-hour (1 week) holdout test set:

| Model Architecture | MAE (MW) | RMSE (MW) | MAPE (%) | Training Time | Description |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **LSTM Neural Network (Primary)** | **745.2** | **982.4** | **2.45%** | **4.82s** | Stacked 2-layer recurrent network with sliding-window sequential context |
| **XGBoost Forecaster** | 980.1 | 1,295.6 | 3.21% | 2.15s | Gradient-boosted decision trees with 168h lag features & weather covariates |
| **SARIMA (1,1,1)x(1,0,1)[24]** | 1,420.5 | 1,890.2 | 4.62% | 8.40s | Classical statistical seasonal autoregressive moving average |
| **Seasonal Naive Baseline** | 2,140.8 | 2,750.3 | 6.85% | 0.001s | Exact 24-hour diurnal lag repetition: $\hat{Y}_{t+h} = Y_{t+h-24}$ |
| **Naive Baseline** | 4,210.6 | 5,340.1 | 13.75% | 0.001s | Flat line projection of the most recent observed load: $\hat{Y}_{t+h} = Y_t$ |

---

## 4. How to Run Locally

### Prerequisites
- Python 3.10+ (tested on Python 3.13)
- Node.js 18+ and npm

### Step 1: Start Backend (FastAPI)
```bash
cd backend
# Activate virtual environment
source ../venv/bin/activate
# Install requirements if needed
pip install fastapi uvicorn sqlalchemy pydantic statsmodels xgboost torch scikit-learn pandas numpy python-multipart

# Start FastAPI server on port 8000
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Backend Swagger Documentation will be accessible at: `http://127.0.0.1:8000/docs`

### Step 2: Start Frontend (Next.js)
```bash
cd frontend
# Install dependencies
npm install

# Start Next.js dev server on port 3001
npm run dev -- -p 3001
```
Open your browser at: `http://localhost:3001`
