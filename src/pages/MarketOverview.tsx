import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Search, Filter, Calendar, Rocket, Wallet, Clock, Newspaper, ChevronRight, Plus, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { trackCategoryView } from '../services/preferenceService';
import { getMarketStatus, isMarketOpen, simulatePriceChange } from '../services/marketService';

interface MarketItem {
  symbol: string;
  price: string;
  change: string;
  percent: string;
  isPositive: boolean;
}

interface SectionProps {
  title: string;
  description: string;
  icon: React.ElementType;
  items: MarketItem[];
}

const MarketSection = ({ title, description, icon: Icon, items: initialItems }: SectionProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    if (isExpanded) {
      trackCategoryView(title);
    }
  }, [isExpanded, title]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isMarketOpen()) {
        setItems(prev => prev.map(item => {
          const currentPrice = parseFloat(item.price.replace(/,/g, ''));
          const newPrice = simulatePriceChange(currentPrice);
          const diff = newPrice - currentPrice;
          const newChange = (parseFloat(item.change) + diff).toFixed(2);
          const newPercent = ((parseFloat(newChange) / (newPrice - parseFloat(newChange))) * 100).toFixed(2);
          return {
            ...item,
            price: newPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
            change: newChange,
            percent: newPercent,
            isPositive: parseFloat(newChange) >= 0
          };
        }));
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
      <div className="flex items-start justify-between mb-6">
        <div className="flex gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
            <Icon size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 tracking-tight">{title}</h3>
            <p className="text-sm text-gray-500">{description}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {items.slice(0, 3).map((item, idx) => (
          <div key={idx} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-2xl transition-colors border border-transparent hover:border-gray-100">
            <div>
              <p className="font-bold text-gray-900">{item.symbol}</p>
              <p className="text-xs text-gray-500">₹{item.price}</p>
            </div>
            <div className="text-right">
              <p className={cn("font-bold text-sm", item.isPositive ? "text-green-600" : "text-red-600")}>
                {item.isPositive ? "+" : ""}{item.percent}%
              </p>
              <p className={cn("text-[10px] font-medium", item.isPositive ? "text-green-500" : "text-red-500")}>
                {item.isPositive ? "+" : ""}{item.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full mt-4 py-3 border border-gray-100 rounded-2xl text-sm font-bold text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 group/btn"
      >
        Explore More Stocks
        <ChevronRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 space-y-3 border-t border-gray-50 mt-4">
              {[...Array(5)].map((_, idx) => (
                <div key={idx + 3} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-2xl transition-colors">
                  <div>
                    <p className="font-bold text-gray-900">STOCK_{idx + 4}</p>
                    <p className="text-xs text-gray-500">₹{(Math.random() * 5000).toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-green-600 font-bold text-sm">+{(Math.random() * 5).toFixed(2)}%</p>
                  </div>
                </div>
              ))}
              <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest pt-2">Showing Top 20 Performers</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const MarketOverview = () => {
  const marketStatus = getMarketStatus();
  const intradayItems: MarketItem[] = [
    { symbol: 'RELIANCE', price: '2,985.40', change: '45.20', percent: '1.54', isPositive: true },
    { symbol: 'TCS', price: '4,120.15', change: '58.30', percent: '1.43', isPositive: true },
    { symbol: 'HDFCBANK', price: '1,450.20', change: '12.50', percent: '0.87', isPositive: true },
  ];

  const screenerItems: MarketItem[] = [
    { symbol: 'INFY', price: '1,620.45', change: '22.10', percent: '1.38', isPositive: true },
    { symbol: 'ITC', price: '410.20', change: '-8.40', percent: '2.01', isPositive: false },
    { symbol: 'WIPRO', price: '480.15', change: '-5.30', percent: '1.09', isPositive: false },
  ];

  const etfItems: MarketItem[] = [
    { symbol: 'NIFTYBEES', price: '245.30', change: '1.20', percent: '0.49', isPositive: true },
    { symbol: 'JUNIORBEES', price: '560.15', change: '4.30', percent: '0.77', isPositive: true },
    { symbol: 'BANKBEES', price: '480.90', change: '-2.10', percent: '0.43', isPositive: false },
  ];

  const eventItems: MarketItem[] = [
    { symbol: 'SBIN', price: '760.45', change: '-4.20', percent: '0.55', isPositive: false },
    { symbol: 'BHARTIARTL', price: '1,210.30', change: '15.40', percent: '1.29', isPositive: true },
    { symbol: 'ICICIBANK', price: '1,085.20', change: '8.10', percent: '0.75', isPositive: true },
  ];

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Market Explorer</h1>
            <span className={cn(
              "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest",
              marketStatus === 'LIVE' ? "bg-green-100 text-green-600 animate-pulse" : "bg-gray-100 text-gray-400"
            )}>
              {marketStatus}
            </span>
          </div>
          <p className="text-gray-500">Discover opportunities across all segments</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
          <button className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-200">Equities</button>
          <button className="px-4 py-2 text-gray-500 text-sm font-bold rounded-xl hover:bg-gray-50">Indices</button>
          <button className="px-4 py-2 text-gray-500 text-sm font-bold rounded-xl hover:bg-gray-50">Commodities</button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          <MarketSection 
            title="Intraday" 
            description="Monitor top intraday performers in real time" 
            icon={Clock} 
            items={intradayItems} 
          />
          <MarketSection 
            title="ETF Screener" 
            description="Get the best of Mutual Funds and flexibility of Stocks" 
            icon={Filter} 
            items={etfItems} 
          />
          <MarketSection 
            title="IPO" 
            description="Track upcoming and ongoing IPOs" 
            icon={Rocket} 
            items={intradayItems} 
          />
          <MarketSection 
            title="MTFs" 
            description="Buy now, pay later" 
            icon={Wallet} 
            items={screenerItems} 
          />
        </div>

        {/* Right Column */}
        <div className="space-y-8">
          <MarketSection 
            title="Stock Screener" 
            description="Filter based on RSI, PE ratio and more" 
            icon={Search} 
            items={screenerItems} 
          />
          <MarketSection 
            title="Stock Events" 
            description="Dividends, bonus, buybacks and more" 
            icon={Calendar} 
            items={eventItems} 
          />
          <MarketSection 
            title="Demat Account" 
            description="Begin your stock market journey" 
            icon={Plus} 
            items={etfItems} 
          />
          <MarketSection 
            title="Share Market Today" 
            description="Live news updates from stock market" 
            icon={Newspaper} 
            items={eventItems} 
          />
        </div>
      </div>
    </div>
  );
};

