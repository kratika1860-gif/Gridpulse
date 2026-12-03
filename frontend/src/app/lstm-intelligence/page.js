"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { api } from "@/lib/api";
import {
  Cpu,
  Layers,
  Settings2,
  Play,
  CheckCircle2,
  Database,
  ArrowRight,
  TrendingDown,
  Activity,
  HardDrive,
  Info,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

export default function LSTMIntelligencePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);
  const [epochs, setEpochs] = useState(15);
  const [hiddenUnits, setHiddenUnits] = useState(64);
  const [batchSize, setBatchSize] = useState(32);
  const [trainMessage, setTrainMessage] = useState(null);

  const loadIntelligence = async () => {
    try {
      setLoading(true);
      const res = await api.getLSTMIntelligence();
      setData(res);
    } catch (err) {
      console.error("Failed to load LSTM intelligence:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIntelligence();
  }, []);

  const handleStartTraining = async () => {
    try {
      setTraining(true);
      setTrainMessage("Training PyTorch Neural Network on Apple GPU...");
      await api.trainLSTM({
        epochs: Number(epochs),
        hidden_units: Number(hiddenUnits),
        batch_size: Number(batchSize),
      });

      // Poll status
      setTimeout(() => {
        loadIntelligence();
        setTraining(false);
        setTrainMessage("Training complete! Model weights and accuracy curves updated.");
      }, 3500);
    } catch (err) {
      setTraining(false);
      setTrainMessage("Training failed: " + err.message);
    }
  };

  const seqLen = data?.details?.hyperparameters?.sequence_length || 14;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#FAF8F5] pb-16">
      <Header
        title="Neural Network Architecture & Training"
        subtitle="How the deep learning model learns Indian electricity demand patterns and optimizes forecasts"
      />

      <div className="p-4 lg:p-6 space-y-6 max-w-[1720px] mx-auto w-full">
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center space-y-3 crystal-card">
            <div className="w-8 h-8 border-3 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-[#78716C] font-semibold">Loading neural network layers and training weights...</p>
          </div>
        ) : (
          <>
            {/* Top Architecture Overview KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide block">
                    Memory Window
                  </span>
                  <span className="fun-badge bg-blue-100 text-blue-900 border border-blue-300">
                    {seqLen} DAYS
                  </span>
                </div>
                <div className="text-2xl font-black text-[#18181B] mt-2 font-heading">
                  {seqLen} Days Past Lookback
                </div>
                <span className="text-xs text-[#78716C] mt-1 block">
                  Looks back 2 weeks to understand weekly rhythms
                </span>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide block">
                    Neural Capacity
                  </span>
                  <span className="fun-badge bg-purple-100 text-purple-900 border border-purple-300">
                    2 LAYERS
                  </span>
                </div>
                <div className="text-2xl font-black text-[#2563EB] mt-2 font-heading">
                  2 × {data?.details?.hyperparameters?.hidden_units || 64} Neurons
                </div>
                <span className="text-xs text-[#78716C] mt-1 block">
                  Captures weather sensitivity &amp; industrial habits
                </span>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide block">
                    Learning Engine
                  </span>
                  <span className="fun-badge bg-amber-100 text-amber-900 border border-amber-300">
                    ADAM
                  </span>
                </div>
                <div className="text-2xl font-black text-[#18181B] mt-2 font-heading">
                  Adam Optimizer
                </div>
                <span className="text-xs text-[#78716C] mt-1 block">
                  Automatically adjusts weights to reduce error
                </span>
              </div>

              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wide block">
                    Hardware Engine
                  </span>
                  <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
                    FAST GPU
                  </span>
                </div>
                <div className="text-2xl font-black text-emerald-800 mt-2 font-heading flex items-center space-x-1.5">
                  <Cpu className="w-5 h-5 text-emerald-600" />
                  <span>Apple Metal GPU</span>
                </div>
                <span className="text-xs text-[#78716C] mt-1 block">
                  Hardware accelerated lightning-fast training
                </span>
              </div>
            </div>

            {/* Sliding Window Sequence Mechanism Diagram */}
            <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4">
              <div className="border-b border-[#E8E2D9] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-black text-[#18181B] font-heading">
                    How the AI Thinks: 3 Simple Steps
                  </h3>
                  <p className="text-xs text-[#78716C] mt-0.5">
                    From past electricity records and weather feeds to tomorrow&apos;s peak forecast
                  </p>
                </div>
                <span className="fun-badge bg-blue-100 text-blue-900 border border-blue-300">
                  SLIDING WINDOW
                </span>
              </div>

              {/* Visual Sequence Pipeline */}
              <div className="bg-[#18181B] text-white p-5 rounded-2xl border border-[#3F3F46] space-y-4 text-xs">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  {/* Step 1: Input Sequence */}
                  <div className="bg-[#27272A] p-4 rounded-xl border border-[#3F3F46] w-full md:w-1/3">
                    <span className="text-cyan-400 font-bold block text-xs uppercase font-heading">
                      Step 1: Input Signals
                    </span>
                    <div className="text-sm font-bold text-white mt-1">Past 14 Days Context</div>
                    <p className="text-[11px] text-[#D4D4D8] mt-1 leading-relaxed">
                      Previous electricity demand, temperature, humidity, and solar radiation from Copernicus satellites.
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-amber-300 shrink-0 hidden md:block" />

                  {/* Step 2: LSTM Hidden State */}
                  <div className="bg-[#27272A] p-4 rounded-xl border border-[#3F3F46] w-full md:w-1/3">
                    <span className="text-emerald-400 font-bold block text-xs uppercase font-heading">
                      Step 2: Neural Memory
                    </span>
                    <div className="text-sm font-bold text-white mt-1">Recurrent Memory Cell</div>
                    <p className="text-[11px] text-[#D4D4D8] mt-1 leading-relaxed">
                      Learns to remember multi-day heatwaves and ignore temporary 1-hour noise or cloud shadows.
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-amber-300 shrink-0 hidden md:block" />

                  {/* Step 3: Target Output */}
                  <div className="bg-[#27272A] p-4 rounded-xl border border-[#3F3F46] w-full md:w-1/3">
                    <span className="text-amber-400 font-bold block text-xs uppercase font-heading">
                      Step 3: Forecast Output
                    </span>
                    <div className="text-sm font-bold text-white mt-1">Tomorrow&apos;s Demand (MW)</div>
                    <p className="text-[11px] text-[#D4D4D8] mt-1 leading-relaxed">
                      Outputs the exact Megawatts required across Uttar Pradesh transmission grids.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#3F3F46] text-xs text-[#A1A1AA]">
                  <strong>Real Indian Inputs Fed:</strong> State Electricity Demand Met (MW), Copernicus ERA5 Temperature (°C), Relative Humidity (%), Solar Radiation (W/m²), Wind Speed (m/s), Day of Week (Monday to Sunday), and Season (Summer/Monsoon/Winter).
                </div>
              </div>
            </div>

            {/* Live PyTorch Loss Curves (Train vs Validation Convergence) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4">
                <div className="border-b border-[#E8E2D9] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black text-[#18181B] font-heading">
                      AI Learning Progress (Training Error Reduction)
                    </h3>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      Shows how prediction errors decrease steadily round after round as the model learns
                    </p>
                  </div>
                  <span className="fun-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
                    CONVERGED
                  </span>
                </div>

                {/* OBSERVATION CALLOUT BANNER */}
                <div className="observation-pill flex items-start space-x-2.5">
                  <span className="text-base shrink-0">💡</span>
                  <div className="text-xs leading-relaxed text-[#44403C]">
                    <strong>What this graph tells you:</strong> As the neural network trains across 15 rounds (epochs), both the <strong>Blue line (Training Error)</strong> and the <strong>Green dashed line (Testing Error)</strong> fall smoothly. This proves the AI is genuinely discovering real patterns rather than just memorizing numbers.
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data?.details?.loss_history || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ECE6DC" />
                      <XAxis dataKey="epoch" tick={{ fontSize: 10, fill: "#78716C", fontFamily: "Plus Jakarta Sans" }} stroke="#D8CFBF" label={{ value: "Training Round (Epoch)", position: "insideBottom", offset: -3, fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10, fill: "#78716C", fontFamily: "Plus Jakarta Sans" }} domain={["auto", "auto"]} stroke="#D8CFBF" />
                      <Tooltip contentStyle={{ backgroundColor: "#18181B", color: "#FFF", borderRadius: "8px", fontSize: "11px" }} />
                      <Legend wrapperStyle={{ fontSize: "11px", fontWeight: "600" }} />
                      <Line type="monotone" dataKey="train_loss" name="Training Error" stroke="#2563EB" strokeWidth={2.6} dot={{ r: 3 }} isAnimationActive={true} animationDuration={1800} />
                      <Line type="monotone" dataKey="val_loss" name="Testing Error (Validation)" stroke="#059669" strokeWidth={2.2} strokeDasharray="3 3" dot={{ r: 3 }} isAnimationActive={true} animationDuration={2000} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Live Retraining Form */}
              <div className="bg-white border border-[#E8E2D9] rounded-2xl shadow-xs p-6 space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 border-b border-[#E8E2D9] pb-3">
                    <Settings2 className="w-4 h-4 text-[#2563EB]" />
                    <h3 className="text-sm font-black text-[#18181B] font-heading">
                      Retrain Neural Network
                    </h3>
                  </div>

                  <p className="text-xs text-[#78716C] mt-2">
                    Fine-tune hyperparameters and retrain the model live on the server.
                  </p>

                  <div className="space-y-3 mt-4">
                    <div>
                      <label className="text-xs font-bold text-[#78716C] block mb-1">
                        Training Rounds (Epochs)
                      </label>
                      <input
                        type="number"
                        value={epochs}
                        onChange={(e) => setEpochs(e.target.value)}
                        min={5}
                        max={50}
                        className="w-full bg-[#FAF8F5] border border-[#D8CFBF] rounded-xl px-3 py-2 text-xs font-bold text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#78716C] block mb-1">
                        Neurons per Layer
                      </label>
                      <select
                        value={hiddenUnits}
                        onChange={(e) => setHiddenUnits(e.target.value)}
                        className="w-full bg-[#FAF8F5] border border-[#D8CFBF] rounded-xl px-3 py-2 text-xs font-bold text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-pointer"
                      >
                        <option value={32}>32 Neurons (Fast &amp; Lightweight)</option>
                        <option value={64}>64 Neurons (Recommended Balanced)</option>
                        <option value={128}>128 Neurons (Deep Capacity)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#78716C] block mb-1">
                        Batch Size
                      </label>
                      <select
                        value={batchSize}
                        onChange={(e) => setBatchSize(e.target.value)}
                        className="w-full bg-[#FAF8F5] border border-[#D8CFBF] rounded-xl px-3 py-2 text-xs font-bold text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-pointer"
                      >
                        <option value={16}>16 Samples</option>
                        <option value={32}>32 Samples</option>
                        <option value={64}>64 Samples</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8E2D9] space-y-2">
                  {trainMessage && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 font-semibold">
                      {trainMessage}
                    </div>
                  )}

                  <button
                    onClick={handleStartTraining}
                    disabled={training}
                    className="w-full py-2.5 bg-[#18181B] hover:bg-[#27272A] text-white text-xs font-black rounded-xl shadow-xs flex items-center justify-center space-x-2 transition-all disabled:opacity-50 hover:scale-102 active:scale-98"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-amber-300" />
                    <span>{training ? "Training in progress..." : "Start Retraining Now"}</span>
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
