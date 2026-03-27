import React, { memo, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { TrendingUp, BarChart2, Upload, Newspaper, LayoutDashboard, LogIn, Search, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/market', icon: BarChart2, label: 'Market' },
  { to: '/analyze', icon: Upload, label: 'AI Analysis' },
  { to: '/news', icon: Newspaper, label: 'News' },
];

export const Navbar = memo(() => {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-gray-200 md:top-0 md:bottom-auto md:border-t-0 md:border-b z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="hidden md:flex items-center gap-2 font-bold text-xl text-blue-600 hover:scale-105 transition-transform">
            <TrendingUp size={28} />
            <span className="font-display">Bharat Stocks AI</span>
            <div className="ml-2 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100">
              <div className="w-1 h-1 rounded-full bg-blue-500 animate-ping" />
              <span className="text-[8px] font-black text-blue-500 uppercase tracking-tighter">AI Live</span>
            </div>
          </Link>
          
          <div className="flex items-center justify-around w-full md:w-auto md:gap-4">
            <div className="hidden lg:flex items-center bg-gray-100 rounded-xl px-3 py-1.5 border border-transparent focus-within:border-blue-500 focus-within:bg-white transition-all">
              <Search size={16} className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Search stocks (e.g. RELIANCE)" 
                className="bg-transparent border-none focus:ring-0 text-sm w-48 placeholder:text-gray-400"
              />
            </div>

            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "flex flex-col md:flex-row items-center gap-1 md:gap-2 px-3 py-2 text-sm font-medium transition-all duration-200",
                    isActive ? "text-blue-600 scale-105" : "text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-xl"
                  )
                }
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            ))}
            
            <button 
              onClick={() => {
                localStorage.removeItem('isLoggedIn');
                window.location.href = '/login';
              }}
              className="flex flex-col md:flex-row items-center gap-1 md:gap-2 px-3 py-2 text-sm font-bold text-red-600 md:bg-red-50 md:rounded-xl md:px-5 hover:md:bg-red-100 transition-all"
            >
              <LogIn size={20} className="rotate-180" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
});


