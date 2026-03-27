import React, { useState, useRef } from 'react';
import { Upload, FileImage, Loader2, TrendingUp, TrendingDown, AlertCircle, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';

export const StockAnalysis = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeChart = async () => {
    if (!image) return;

    setAnalyzing(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const base64Data = image.split(',')[1];

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            parts: [
              { text: "Analyze this stock chart. Identify key support and resistance levels, current trend, and technical patterns (like head and shoulders, RSI, MACD if visible). Based on the analysis, predict if the stock is likely to go UP or DOWN in the short term. Provide a confidence score and reasoning. Format the response as JSON with fields: prediction (UP/DOWN), confidence (0-100), trend, patterns (array), and reasoning." },
              { inlineData: { mimeType: "image/png", data: base64Data } }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      const data = JSON.parse(response.text || "{}");
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze the chart. Please ensure it's a clear image of a stock graph.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 md:pb-0">
      <header className="text-center space-y-2">
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">AI Stock Vision</h1>
        <p className="text-gray-500 text-lg">Upload a chart and let Gemini predict the next move</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="aspect-video w-full border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all overflow-hidden relative group"
          >
            {image ? (
              <>
                <img src={image} alt="Chart to analyze" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <p className="text-white font-bold">Change Image</p>
                </div>
              </>
            ) : (
              <div className="text-center p-8">
                <div className="bg-blue-100 p-4 rounded-full w-fit mx-auto mb-4 text-blue-600">
                  <Upload size={32} />
                </div>
                <p className="font-bold text-gray-700">Click to upload chart</p>
                <p className="text-sm text-gray-500 mt-1">PNG, JPG or Screenshot</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>

          <button
            disabled={!image || analyzing}
            onClick={analyzeChart}
            className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
          >
            {analyzing ? (
              <>
                <Loader2 className="animate-spin" />
                Analyzing Market Patterns...
              </>
            ) : (
              "Start AI Analysis"
            )}
          </button>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-xl flex items-center gap-3">
              <AlertCircle size={20} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 min-h-[400px]">
          <AnimatePresence mode="wait">
            {!result && !analyzing && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center text-center space-y-4 text-gray-400"
              >
                <FileImage size={64} strokeWidth={1} />
                <p>Your analysis results will appear here</p>
              </motion.div>
            )}

            {analyzing && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center space-y-6"
              >
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-blue-100 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="animate-spin text-blue-600" size={32} />
                  </div>
                </div>
                <div className="space-y-2 text-center">
                  <p className="font-bold text-gray-700">Reading Chart Data...</p>
                  <p className="text-sm text-gray-400">Identifying support & resistance levels</p>
                </div>
              </motion.div>
            )}

            {result && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold">Analysis Result</h3>
                  <div className={cn(
                    "px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1",
                    result.prediction === 'UP' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  )}>
                    {result.prediction === 'UP' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {result.prediction}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Confidence</p>
                    <p className="text-2xl font-bold text-blue-600">{result.confidence}%</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-2xl">
                    <p className="text-xs text-gray-500 uppercase font-bold mb-1">Trend</p>
                    <p className="text-lg font-bold capitalize">{result.trend}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-bold text-gray-700">Patterns Detected</p>
                  <div className="flex flex-wrap gap-2">
                    {result.patterns?.map((p: string) => (
                      <span key={p} className="bg-blue-50 text-blue-600 px-3 py-1 rounded-lg text-xs font-semibold">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-bold text-gray-700">AI Reasoning</p>
                  <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-4 rounded-2xl">
                    {result.reasoning}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-400 italic">
                  <CheckCircle2 size={14} className="text-green-500" />
                  Analysis completed using Gemini 3 Flash
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-blue-50 p-8 rounded-3xl border border-blue-100 mt-8"
      >
        <h3 className="text-xl font-bold text-blue-900 mb-4">How AI Analysis Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
            <p className="font-bold text-blue-800">Pattern Recognition</p>
            <p className="text-sm text-blue-700/70">Gemini identifies classic technical patterns like Double Tops, Head & Shoulders, and Flag patterns.</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
            <p className="font-bold text-blue-800">Trend Analysis</p>
            <p className="text-sm text-blue-700/70">The AI calculates the slope of moving averages and identifies higher highs or lower lows.</p>
          </div>
          <div className="space-y-2">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
            <p className="font-bold text-blue-800">Sentiment & Prediction</p>
            <p className="text-sm text-blue-700/70">By combining all factors, it provides a probabilistic prediction of the next price movement.</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
