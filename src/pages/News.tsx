import React, { useState, useEffect } from 'react';
import { Newspaper, ExternalLink, Clock, Bookmark, Zap, Activity, Sparkles, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateNewsByCategory, getThoughtfulUpdate, NewsItem } from '../services/newsService';

const CATEGORIES = ["Stocks", "IPOs", "Bonds", "Commodities"];

export const News = () => {
  const [selectedCategory, setSelectedCategory] = useState("Stocks");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [thoughtfulUpdate, setThoughtfulUpdate] = useState<{ update: string; sentiment: string } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchNews = async (category: string) => {
    setLoading(true);
    const categoryNews = generateNewsByCategory(category);
    setNews(categoryNews);
    
    // Fetch AI Thoughtful Update
    const update = await getThoughtfulUpdate(category);
    setThoughtfulUpdate(update);
    setLoading(false);
  };

  useEffect(() => {
    fetchNews(selectedCategory);
  }, [selectedCategory]);

  const getNextUpdate = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffset);
    const updateTime = new Date(istNow);
    updateTime.setHours(15, 30, 0, 0);

    if (istNow > updateTime) {
      updateTime.setDate(updateTime.getDate() + 1);
    }

    const diff = updateTime.getTime() - istNow.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Market News</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-gray-500 text-sm">Daily news updated at 3:30 PM IST</p>
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold border border-blue-100">
              <Clock size={10} />
              Next: {getNextUpdate()}
            </div>
          </div>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
                selectedCategory === cat 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                  : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* AI Thoughtful Update Block */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Sparkles size={120} />
          </div>
          
          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                  <Activity size={20} className="text-blue-300" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight">AI Thoughtful Update</h2>
                  <p className="text-blue-200 text-xs font-medium uppercase tracking-widest">Powered by Gemini AI</p>
                </div>
              </div>
              {thoughtfulUpdate && (
                <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full border backdrop-blur-md ${
                  thoughtfulUpdate.sentiment === 'Bullish' ? 'bg-green-500/20 border-green-500/30 text-green-300' :
                  thoughtfulUpdate.sentiment === 'Bearish' ? 'bg-red-500/20 border-red-500/30 text-red-300' :
                  'bg-blue-500/20 border-blue-500/30 text-blue-300'
                }`}>
                  {thoughtfulUpdate.sentiment === 'Bullish' ? <TrendingUp size={16} /> :
                   thoughtfulUpdate.sentiment === 'Bearish' ? <TrendingDown size={16} /> : <Minus size={16} />}
                  <span className="text-xs font-bold uppercase tracking-widest">{thoughtfulUpdate.sentiment}</span>
                </div>
              )}
            </div>

            <div className="min-h-[60px]">
              {loading ? (
                <div className="flex items-center gap-3 text-blue-200/50">
                  <div className="w-5 h-5 border-2 border-blue-300/30 border-t-blue-300 rounded-full animate-spin" />
                  <p className="italic text-sm">Synthesizing market signals for {selectedCategory}...</p>
                </div>
              ) : (
                <p className="text-lg md:text-xl font-medium leading-relaxed text-blue-50">
                  "{thoughtfulUpdate?.update}"
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {news.map((item) => (
            <motion.div
              layout
              key={item.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow group cursor-pointer"
            >
              <div className="aspect-video overflow-hidden relative">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                    item.sentiment === 'positive' ? 'bg-green-50 text-green-600' :
                    item.sentiment === 'negative' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {item.category}
                  </span>
                  <Bookmark size={18} className="text-gray-400 hover:text-blue-600 transition-colors" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors line-clamp-2">
                  {item.title}
                </h3>
                <div className="flex items-center gap-4 text-sm text-gray-500 pt-2 border-t border-gray-50">
                  <span className="font-semibold text-gray-700">{item.source}</span>
                  <span className="flex items-center gap-1">
                    <Clock size={14} /> {item.time}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

