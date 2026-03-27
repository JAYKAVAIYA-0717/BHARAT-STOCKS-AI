/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, memo, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';

// Lazy load pages for better initial load performance
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const MarketOverview = lazy(() => import('./pages/MarketOverview').then(m => ({ default: m.MarketOverview })));
const StockAnalysis = lazy(() => import('./pages/StockAnalysis').then(m => ({ default: m.StockAnalysis })));
const News = lazy(() => import('./pages/News').then(m => ({ default: m.News })));
const Login = lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));

// Loading fallback component
const PageLoader = () => (
  <div className="h-[60vh] w-full flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default function App() {
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    // Simulate auth check
    setAuthChecked(true);
  }, []);

  if (!authChecked) return <PageLoader />;

  return (
    <Router>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-700">
                <Navbar />
                <main className="max-w-7xl mx-auto px-4 pt-8 md:pt-24 pb-24 md:pb-12">
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/market" element={<MarketOverview />} />
                    <Route path="/analyze" element={<StockAnalysis />} />
                    <Route path="/news" element={<News />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          } />
        </Routes>
      </Suspense>
    </Router>
  );
}



