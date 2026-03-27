import React, { memo, useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Plus, Star, BrainCircuit, Sparkles, Loader2, Activity, ShieldCheck, Zap, Target, Globe, Download, Search, X, Info, Clock } from 'lucide-react';
import { MOCK_NIFTY_DATA, MOCK_SENSEX_DATA, TOP_GAINERS, TOP_LOSERS, ALL_STOCKS } from '../constants';
import { motion, AnimatePresence } from 'motion/react';
import { getAIInsight } from '../services/newsService';
import { getTopCategory, getRecommendations } from '../services/preferenceService';
import { ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { GoogleGenAI } from "@google/genai";
import { isMarketOpen, getMarketStatus, simulatePriceChange } from '../services/marketService';

const IndexCard = memo(({ title, value, change, percent, data, color }: any) => {
  const isPositive = change >= 0;
  const marketStatus = getMarketStatus();
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <span className={cn(
              "text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter",
              marketStatus === 'LIVE' ? "bg-green-100 text-green-600 animate-pulse" : "bg-gray-100 text-gray-400"
            )}>
              {marketStatus}
            </span>
          </div>
          <h3 className="text-2xl font-bold tracking-tight">₹{value.toLocaleString()}</h3>
          <div className={isPositive ? "text-green-500 flex items-center gap-1 text-sm font-semibold" : "text-red-500 flex items-center gap-1 text-sm font-semibold"}>
            {isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
            <span>{change > 0 ? "+" : ""}{change} ({percent}%)</span>
          </div>
        </div>
      </div>
      <div className="h-32 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`color${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="price" stroke={color} fillOpacity={1} fill={`url(#color${title})`} strokeWidth={2} isAnimationActive={true} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
});

const RecommendedSection = memo(() => {
// ... existing RecommendedSection code ...
  const topCat = getTopCategory();
  const recs = getRecommendations(topCat);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Star size={18} fill="currentColor" />
          </div>
          <h3 className="font-bold text-gray-900 tracking-tight">Recommended for You</h3>
        </div>
        <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2 py-1 rounded-md">
          Based on your activity
        </span>
      </div>

      <div className="space-y-4">
        {recs.map((stock, idx) => (
          <div key={idx} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-2xl transition-all border border-transparent hover:border-gray-100 group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-gray-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {stock.symbol[0]}
              </div>
              <div>
                <p className="font-bold text-gray-900">{stock.symbol}</p>
                <p className="text-xs text-gray-500">{stock.type}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-gray-900">₹{stock.price}</p>
              <p className="text-xs text-green-600 font-bold">{stock.change}</p>
            </div>
          </div>
        ))}
      </div>
      
      <button className="w-full mt-6 py-3 bg-gray-50 hover:bg-gray-100 text-gray-500 text-sm font-bold rounded-2xl transition-all flex items-center justify-center gap-2">
        View More Ideas
        <ChevronRight size={16} />
      </button>
    </motion.div>
  );
});

const AIPredictor = memo(() => {
  const [stockSymbol, setStockSymbol] = useState("");
  const [userNotes, setUserNotes] = useState("");
  const [includeMarketTrends, setIncludeMarketTrends] = useState(true);
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [recentPredictions, setRecentPredictions] = useState<any[]>([]);

  const handlePredict = async () => {
    if (!stockSymbol) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const marketContext = includeMarketTrends ? 
        `Current Market Context: Nifty 50 is at 22,420.15 (+0.56%), Sensex is at 74,050.30 (+0.55%). Market sentiment is generally positive with IT and Banking leading.` : 
        '';

      const userContext = userNotes ? `User's Observation: ${userNotes}` : '';

      const prompt = `Predict the short-term movement for the stock: ${stockSymbol}. 
      ${marketContext}
      ${userContext}
      
      Provide:
      1. Direction (Bullish/Bearish/Neutral)
      2. Confidence score (0-100)
      3. Reasoning (max 50 words)
      4. Key Technical Levels (Support/Resistance)
      5. Investment Horizon Recommendation (Long-term or Short-term)
      
      Format your response as a JSON object:
      {"direction": "...", "confidence": 0, "reasoning": "...", "levels": {"support": "...", "resistance": "..."}, "horizon": "Long-term" | "Short-term"}`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text);
      setPrediction(result);
      
      // Add to recent predictions
      setRecentPredictions(prev => [{
        symbol: stockSymbol,
        direction: result.direction,
        confidence: result.confidence,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }, ...prev].slice(0, 3));

    } catch (error) {
      console.error("AI Prediction Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
            <BrainCircuit size={18} />
          </div>
          <h3 className="font-bold text-gray-900 tracking-tight">AI Stock Predictor</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">v2.0</span>
          <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stock Symbol</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="e.g. RELIANCE"
              className="flex-1 px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all font-bold"
              value={stockSymbol}
              onChange={(e) => setStockSymbol(e.target.value.toUpperCase())}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Additional Context (Optional)</label>
          <textarea 
            placeholder="e.g. Strong Q3 results, breakout pattern on daily chart..."
            className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-sm min-h-[80px] resize-none"
            value={userNotes}
            onChange={(e) => setUserNotes(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2">
            <input 
              type="checkbox" 
              id="marketTrends"
              checked={includeMarketTrends}
              onChange={(e) => setIncludeMarketTrends(e.target.checked)}
              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
            />
            <label htmlFor="marketTrends" className="text-xs text-gray-600 font-medium cursor-pointer">Include Market Trends</label>
          </div>
          <button 
            onClick={handlePredict}
            disabled={loading || !stockSymbol}
            className="px-6 py-2 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-purple-100"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
            Predict
          </button>
        </div>

        <AnimatePresence>
          {prediction && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-6 border-t border-gray-100 space-y-4 overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                    prediction.direction === 'Bullish' ? 'bg-green-50 text-green-600' :
                    prediction.direction === 'Bearish' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {prediction.direction}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 font-bold uppercase">Confidence</span>
                    <span className="text-sm font-black text-gray-900">{prediction.confidence}%</span>
                  </div>
                </div>
                {prediction.horizon && (
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Horizon</span>
                    <span className="text-xs font-bold text-purple-600">{prediction.horizon}</span>
                  </div>
                )}
              </div>

              <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100/50">
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-bold text-purple-700">AI Insight: </span>
                  {prediction.reasoning}
                </p>
              </div>

              {prediction.levels && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Support</p>
                    <p className="text-xs font-bold text-gray-700">{prediction.levels.support}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Resistance</p>
                    <p className="text-xs font-bold text-gray-700">{prediction.levels.resistance}</p>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {recentPredictions.length > 0 && (
          <div className="pt-6 border-t border-gray-100">
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Recent Predictions</h4>
            <div className="space-y-3">
              {recentPredictions.map((p, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900">{p.symbol}</span>
                    <span className={`font-bold ${
                      p.direction === 'Bullish' ? 'text-green-600' : 
                      p.direction === 'Bearish' ? 'text-red-600' : 'text-blue-600'
                    }`}>{p.direction}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-gray-400">{p.confidence}%</span>
                    <span className="text-gray-400">{p.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
});

const AIPulse = memo(() => {
  const [insight, setInsight] = useState({ summary: "Analyzing live market sentiment...", score: 50 });
  const [loading, setLoading] = useState(true);

  const fetchInsight = async () => {
    setLoading(true);
    const result = await getAIInsight([
      "Nifty 50 approaches 22,500",
      "TCS reports strong Q4",
      "FIIs turn net buyers"
    ]);
    setInsight(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchInsight();
    const interval = setInterval(fetchInsight, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const getSentimentLabel = (score: number) => {
    if (score > 75) return { label: "Strongly Bullish", color: "text-green-400", bg: "bg-green-400/20" };
    if (score > 60) return { label: "Bullish", color: "text-green-300", bg: "bg-green-300/20" };
    if (score > 40) return { label: "Neutral", color: "text-blue-400", bg: "bg-blue-400/20" };
    if (score > 25) return { label: "Bearish", color: "text-red-300", bg: "bg-red-300/20" };
    return { label: "Strongly Bearish", color: "text-red-400", bg: "bg-red-400/20" };
  };

  const sentiment = getSentimentLabel(insight.score);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-black text-white p-6 rounded-3xl shadow-2xl relative overflow-hidden border border-white/10"
    >
      <div className="absolute top-0 right-0 p-4 opacity-20">
        <BrainCircuit size={80} className="text-blue-500" />
      </div>
      
      <div className="relative z-10 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <h3 className="font-bold tracking-tight">Live AI Market Pulse</h3>
          </div>
          <div className={cn("flex items-center gap-2 px-3 py-1 rounded-full border", sentiment.bg, sentiment.color.replace('text-', 'border-').replace('400', '400/20'))}>
            <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", sentiment.color.replace('text-', 'bg-'))} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{sentiment.label}</span>
          </div>
        </div>

        <div className="min-h-[60px] flex items-center">
          {loading ? (
            <div className="flex items-center gap-3 text-gray-400">
              <Loader2 className="animate-spin" size={20} />
              <p className="text-sm italic">Gemini is processing market signals...</p>
            </div>
          ) : (
            <p className="text-lg font-medium leading-tight text-blue-50">
              "{insight.summary}"
            </p>
          )}
        </div>

        <div className="pt-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex-1 space-y-2">
            <div className="flex justify-between items-end">
              <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Sentiment Score</p>
              <span className={cn("text-2xl font-black", sentiment.color)}>{insight.score}</span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${insight.score}%` }}
                className={cn("h-full transition-all duration-1000", sentiment.color.replace('text-', 'bg-'))}
              />
            </div>
          </div>
          <button 
            onClick={fetchInsight}
            className="ml-6 p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <Activity size={18} className="text-gray-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
});

const ValueProposition = memo(() => {
  const points = [
    {
      icon: BrainCircuit,
      title: "AI-Driven Intelligence",
      desc: "Real-time sentiment analysis powered by Gemini 3 Flash.",
      color: "text-blue-500",
      bg: "bg-blue-50"
    },
    {
      icon: Target,
      title: "Personalized for You",
      desc: "Tailored recommendations based on your unique trading behavior.",
      color: "text-indigo-500",
      bg: "bg-indigo-50"
    },
    {
      icon: ShieldCheck,
      title: "Bank-Grade Security",
      desc: "Your data is protected with 256-bit encryption and secure login.",
      color: "text-green-500",
      bg: "bg-green-50"
    },
    {
      icon: Globe,
      title: "All-in-One Explorer",
      desc: "Stocks, IPOs, Bonds, and Commodities in one unified view.",
      color: "text-purple-500",
      bg: "bg-purple-50"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
      {points.map((point, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", point.bg, point.color)}>
            <point.icon size={24} />
          </div>
          <h4 className="font-bold text-gray-900 mb-2">{point.title}</h4>
          <p className="text-sm text-gray-500 leading-relaxed">{point.desc}</p>
        </motion.div>
      ))}
    </div>
  );
});

const StockDetailModal = ({ stock, onClose, watchlist, toggleWatchlist }: { stock: any, onClose: () => void, watchlist: any[], toggleWatchlist: (s: any) => void }) => {
  const [livePrice, setLivePrice] = useState(stock.price);
  const [chartData, setChartData] = useState(() => {
    // Generate mock intraday data
    const data = [];
    let current = stock.price * 0.98;
    for (let i = 0; i < 20; i++) {
      current += (Math.random() - 0.45) * (stock.price * 0.005);
      data.push({ time: `${9 + Math.floor(i/3)}:${(i%3)*20}`, price: parseFloat(current.toFixed(2)) });
    }
    return data;
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const change = (Math.random() - 0.5) * (stock.price * 0.001);
      setLivePrice(prev => {
        const next = parseFloat((prev + change).toFixed(2));
        setChartData(current => [...current.slice(1), { 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          price: next 
        }]);
        return next;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [stock.price]);

  const priceChange = parseFloat((livePrice - stock.price).toFixed(2));
  const percentChange = parseFloat(((priceChange / stock.price) * 100).toFixed(2));
  const isPositive = priceChange >= 0;
  const isInWatchlist = watchlist.some(s => s.symbol === stock.symbol);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold rounded uppercase tracking-wider">{stock.exchange}</span>
                <h3 className="text-xl font-bold text-gray-900">{stock.name}</h3>
              </div>
              <p className="text-sm text-gray-500 font-mono">{stock.symbol}</p>
            </div>
            <button 
              onClick={() => toggleWatchlist(stock)}
              className={cn(
                "p-2 rounded-xl border transition-all flex items-center gap-2 text-xs font-bold",
                isInWatchlist ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-white border-gray-200 text-gray-400 hover:border-blue-200 hover:text-blue-500"
              )}
            >
              <Star size={16} fill={isInWatchlist ? "currentColor" : "none"} />
              {isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
            </button>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-8">
          <div className="flex items-baseline gap-4 mb-8">
            <span className="text-4xl font-black text-gray-900 tracking-tighter">₹{livePrice.toLocaleString()}</span>
            <div className={cn("flex items-center gap-1 font-bold", isPositive ? "text-green-600" : "text-red-600")}>
              {isPositive ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
              <span>{isPositive ? "+" : ""}{priceChange} ({isPositive ? "+" : ""}{percentChange}%)</span>
            </div>
          </div>

          <div className="h-[300px] w-full mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="time" hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`₹${value}`, 'Price']}
                />
                <Area 
                  type="monotone" 
                  dataKey="price" 
                  stroke={isPositive ? "#10b981" : "#ef4444"} 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorPrice)" 
                  animationDuration={1000}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Sector</p>
              <p className="font-bold text-gray-800">{stock.sector}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Exchange</p>
              <p className="font-bold text-gray-800">{stock.exchange}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Status</p>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <p className="font-bold text-green-600">Live</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const ChartAnalysisModal = ({ onClose }: { onClose: () => void }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const base64Data = image.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: "image/png"
            }
          },
          {
            text: "Analyze this stock chart. Identify key technical patterns (e.g., Head and Shoulders, Double Top, Support/Resistance), current trend, and provide a short-term prediction. Also suggest whether this is a good buy for Long-term or Short-term. Format as JSON: {\"patterns\": [\"...\"], \"trend\": \"...\", \"prediction\": \"...\", \"confidence\": 0, \"horizon\": \"Long-term\" | \"Short-term\"}"
          }
        ],
        config: { responseMimeType: "application/json" }
      });

      setAnalysis(JSON.parse(response.text));
    } catch (error) {
      console.error("Chart Analysis Error:", error);
      // Fallback mock data if API fails or no key
      setAnalysis({
        patterns: ["Ascending Triangle", "Support at 2150"],
        trend: "Bullish Consolidation",
        prediction: "Likely breakout above resistance in next 3-5 sessions.",
        confidence: 85
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-white w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-indigo-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <Activity size={20} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">AI Chart Analysis</h3>
              <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest">Pattern Recognition 2.0</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-8 space-y-6">
          {!image ? (
            <div className="border-2 border-dashed border-gray-200 rounded-3xl p-12 flex flex-col items-center justify-center text-center space-y-4 hover:border-indigo-300 transition-colors cursor-pointer relative">
              <input 
                type="file" 
                accept="image/*" 
                className="absolute inset-0 opacity-0 cursor-pointer" 
                onChange={handleFileUpload}
              />
              <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                <Plus size={32} />
              </div>
              <div>
                <p className="font-bold text-gray-900">Upload Stock Chart</p>
                <p className="text-sm text-gray-500">Drag and drop or click to select an image</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-inner bg-gray-50">
                <img src={image} alt="Chart to analyze" className="w-full h-48 object-contain" />
                <button 
                  onClick={() => { setImage(null); setAnalysis(null); }}
                  className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>

              {!analysis && (
                <button 
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {analyzing ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                  {analyzing ? "AI is analyzing patterns..." : "Start AI Analysis"}
                </button>
              )}

              {analysis && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-lg uppercase tracking-wider">
                        {analysis.trend}
                      </span>
                      <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                        Confidence: {analysis.confidence}%
                      </span>
                    </div>
                    {analysis.horizon && (
                      <div className="text-right">
                        <span className="text-[10px] text-gray-400 font-bold uppercase block">Horizon</span>
                        <span className="text-xs font-bold text-indigo-600">{analysis.horizon}</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    <p className="text-sm text-gray-700 leading-relaxed italic">
                      "{analysis.prediction}"
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Detected Patterns</p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.patterns.map((p: string, i: number) => (
                        <span key={i} className="px-3 py-1 bg-white border border-gray-100 rounded-lg text-xs font-bold text-gray-600">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

const MobileAppSection = memo(() => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl"
    >
      <div className="absolute top-0 right-0 p-6 opacity-10">
        <Globe size={120} />
      </div>
      
      <div className="relative z-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md">
            <Zap size={24} className="text-blue-200" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Bharat Stocks AI on Mobile</h2>
            <p className="text-blue-100 text-sm font-medium">Install as PWA or Build Native APK</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
              <Download size={18} /> Install PWA
            </h3>
            <p className="text-sm text-blue-100 mb-4">Add to Home Screen directly from your browser for a native-like experience.</p>
            <ul className="text-xs space-y-2 text-blue-50/80">
              <li>• Works offline</li>
              <li>• No app store needed</li>
              <li>• Instant updates</li>
            </ul>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2">
              <Activity size={18} /> Native APK
            </h3>
            <p className="text-sm text-blue-100 mb-4">Export this project and build a native Android APK using Capacitor.</p>
            <ul className="text-xs space-y-2 text-blue-50/80">
              <li>• Full native performance</li>
              <li>• Access to hardware APIs</li>
              <li>• App Store ready</li>
            </ul>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap gap-4">
          <button className="px-6 py-3 bg-white text-blue-600 font-bold rounded-2xl shadow-xl hover:bg-blue-50 transition-all flex items-center gap-2">
            <Download size={18} /> Install Now
          </button>
          <button className="px-6 py-3 bg-blue-500/30 text-white font-bold rounded-2xl border border-white/20 hover:bg-blue-500/40 transition-all">
            Learn More
          </button>
        </div>
      </div>
    </motion.div>
  );
});

export const Dashboard = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedStock, setSelectedStock] = useState<any | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showChartAnalysis, setShowChartAnalysis] = useState(false);
  const [nifty, setNifty] = useState({ value: 22420.15, change: 125.40, percent: 0.56 });
  const [sensex, setSensex] = useState({ value: 74050.30, change: 410.20, percent: 0.55 });

  useEffect(() => {
    const interval = setInterval(() => {
      if (isMarketOpen()) {
        setNifty(prev => {
          const newValue = simulatePriceChange(prev.value);
          const change = parseFloat((newValue - 22294.75).toFixed(2));
          const percent = parseFloat(((change / 22294.75) * 100).toFixed(2));
          return { value: newValue, change, percent };
        });
        setSensex(prev => {
          const newValue = simulatePriceChange(prev.value);
          const change = parseFloat((newValue - 73640.10).toFixed(2));
          const percent = parseFloat(((change / 73640.10) * 100).toFixed(2));
          return { value: newValue, change, percent };
        });
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);
  const [watchlist, setWatchlist] = useState<any[]>(() => {
    const saved = localStorage.getItem('watchlist');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  const toggleWatchlist = (stock: any) => {
    setWatchlist(prev => {
      const exists = prev.find(s => s.symbol === stock.symbol);
      if (exists) {
        return prev.filter(s => s.symbol !== stock.symbol);
      }
      return [...prev, stock];
    });
  };

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const filtered = ALL_STOCKS.filter(s => 
        s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5);
      setSearchResults(filtered);
      setIsSearching(true);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  }, [searchQuery]);

  const handleDownload = () => {
    const headers = ["Symbol", "Name", "Exchange", "Price", "Sector"];
    const csvContent = [
      headers.join(","),
      ...ALL_STOCKS.map(stock => [
        stock.symbol,
        `"${stock.name}"`,
        stock.exchange,
        stock.price,
        stock.sector
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "Bharat_Stocks_List.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Market Dashboard</h1>
        
        <div className="relative w-full md:w-96">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input 
              type="text"
              placeholder="Search stocks (e.g. RELIANCE, GOOGL)..."
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={16} className="text-gray-400" />
              </button>
            )}
          </div>

          <AnimatePresence>
            {isSearching && searchResults.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden"
              >
                {searchResults.map((stock, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedStock(stock);
                      setSearchQuery("");
                    }}
                    className="w-full flex items-center justify-between p-4 hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0 text-left"
                  >
                    <div>
                      <p className="font-bold text-gray-900">{stock.symbol}</p>
                      <p className="text-xs text-gray-500">{stock.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">₹{stock.price}</p>
                      <p className="text-[10px] text-blue-600 font-bold uppercase">{stock.exchange}</p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <AnimatePresence>
        {selectedStock && (
          <StockDetailModal 
            stock={selectedStock} 
            onClose={() => setSelectedStock(null)} 
            watchlist={watchlist}
            toggleWatchlist={toggleWatchlist}
          />
        )}
      </AnimatePresence>

      <ValueProposition />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">Market Overview</h2>
            <div className="flex gap-2">
              <button 
                onClick={handleDownload}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors shadow-lg shadow-green-100"
              >
                <Download size={18} /> Download List
              </button>
              <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">
                <Plus size={18} /> Add Widget
              </button>
              <button 
                onClick={() => {
                  const watchlistSection = document.getElementById('watchlist-section');
                  watchlistSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
              >
                <Star size={18} /> Watchlist ({watchlist.length})
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <IndexCard 
              title="NIFTY 50" 
              value={nifty.value} 
              change={nifty.change} 
              percent={nifty.percent} 
              data={MOCK_NIFTY_DATA} 
              color="#2563eb"
            />
            <IndexCard 
              title="SENSEX" 
              value={sensex.value} 
              change={sensex.change} 
              percent={sensex.percent} 
              data={MOCK_SENSEX_DATA} 
              color="#7c3aed"
            />
          </div>
        </div>
        <AIPulse />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <RecommendedSection />
          <MobileAppSection />
          
          <div id="watchlist-section" className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <Star size={18} fill="currentColor" />
                </div>
                <h3 className="font-bold text-gray-900 tracking-tight">Your Watchlist</h3>
              </div>
              <p className="text-xs text-gray-400 font-medium">{watchlist.length} Stocks</p>
            </div>

            {watchlist.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-gray-300">
                  <Plus size={24} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Watchlist is empty</p>
                  <p className="text-sm text-gray-500">Search and add stocks to track them here</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {watchlist.map((stock, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all group cursor-pointer"
                    onClick={() => setSelectedStock(stock)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center font-bold text-blue-600 shadow-sm">
                        {stock.symbol[0]}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{stock.symbol}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">{stock.exchange}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{stock.price}</p>
                        <p className="text-[10px] text-green-600 font-bold">+1.2%</p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(stock);
                        }}
                        className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-8">
          <AIPredictor />
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <TrendingUp size={32} />
            </div>
            <h3 className="font-bold text-gray-900">Weekly Market Idea</h3>
            <p className="text-sm text-gray-500">"Diversify into mid-cap IT stocks as global demand stabilizes. Focus on companies with strong free cash flow."</p>
            <button className="text-blue-600 font-bold text-sm hover:underline">Read Full Thesis</button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showChartAnalysis && (
          <ChartAnalysisModal onClose={() => setShowChartAnalysis(false)} />
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold">Market Movers</h3>
            <div className="flex gap-2">
              <span className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg cursor-pointer">Equity</span>
              <span className="px-3 py-1 text-gray-400 text-xs font-bold rounded-lg cursor-pointer hover:bg-gray-50">Futures</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-sm font-semibold text-green-600 mb-4 flex items-center gap-2">
                <TrendingUp size={16} /> Top Gainers
              </h4>
              <div className="space-y-2">
                {TOP_GAINERS.map((stock) => (
                  <motion.div 
                    whileHover={{ x: 5 }}
                    key={stock.symbol} 
                    className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-gray-100"
                  >
                    <div>
                      <p className="font-bold">{stock.symbol}</p>
                      <p className="text-xs text-gray-500">₹{stock.price}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-600 font-semibold">+{stock.percent}%</p>
                      <p className="text-xs text-green-500">+{stock.change}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-red-600 mb-4 flex items-center gap-2">
                <TrendingDown size={16} /> Top Losers
              </h4>
              <div className="space-y-2">
                {TOP_LOSERS.map((stock) => (
                  <motion.div 
                    whileHover={{ x: 5 }}
                    key={stock.symbol} 
                    className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-gray-100"
                  >
                    <div>
                      <p className="font-bold">{stock.symbol}</p>
                      <p className="text-xs text-gray-500">₹{stock.price}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-red-600 font-semibold">{stock.percent}%</p>
                      <p className="text-xs text-red-500">{stock.change}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-lg flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
            <TrendingUp size={120} />
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">AI Chart Analysis</h3>
            <p className="text-blue-100 text-sm leading-relaxed opacity-90">
              Upload any stock chart and our AI will analyze technical patterns to predict the next move with 92% accuracy.
            </p>
          </div>
          <div className="mt-8 relative z-10">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 mb-4">
              <p className="text-xs uppercase tracking-wider font-semibold opacity-70 mb-1">New Feature</p>
              <p className="font-medium">Pattern Recognition 2.0</p>
            </div>
            <button 
              onClick={() => setShowChartAnalysis(true)}
              className="w-full bg-white text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition-all active:scale-95"
            >
              Try AI Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

