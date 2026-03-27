export const trackCategoryView = (category: string) => {
  const views = JSON.parse(localStorage.getItem('categoryViews') || '{}');
  views[category] = (views[category] || 0) + 1;
  localStorage.setItem('categoryViews', JSON.stringify(views));
};

export const getTopCategory = () => {
  const views = JSON.parse(localStorage.getItem('categoryViews') || '{}');
  let topCat = 'Stocks';
  let maxViews = 0;
  
  for (const [cat, count] of Object.entries(views)) {
    if ((count as number) > maxViews) {
      maxViews = count as number;
      topCat = cat;
    }
  }
  
  return topCat;
};

export const getRecommendations = (topCategory: string) => {
  const recommendations: Record<string, any[]> = {
    "Stocks": [
      { symbol: "RELIANCE", price: "2,985.40", change: "+1.54%", type: "Bluechip" },
      { symbol: "TCS", price: "4,120.15", change: "+1.43%", type: "IT Giant" },
      { symbol: "INFY", price: "1,620.45", change: "+1.38%", type: "Tech" }
    ],
    "IPOs": [
      { symbol: "TECH_IPO", price: "450.00", change: "Upcoming", type: "Tech" },
      { symbol: "FOOD_IPO", price: "120.00", change: "Live", type: "Consumer" },
      { symbol: "GREEN_IPO", price: "300.00", change: "Upcoming", type: "Energy" }
    ],
    "Bonds": [
      { symbol: "GOV_BOND_10Y", price: "7.15%", change: "-0.02%", type: "G-Sec" },
      { symbol: "CORP_BOND_AAA", price: "8.45%", change: "+0.05%", type: "Corporate" },
      { symbol: "GOLD_BOND_S6", price: "6,250", change: "+1.2%", type: "Sovereign" }
    ],
    "Commodities": [
      { symbol: "GOLD", price: "72,450", change: "+0.85%", type: "Metal" },
      { symbol: "SILVER", price: "84,120", change: "+1.15%", type: "Metal" },
      { symbol: "CRUDE_OIL", price: "6,850", change: "-0.45%", type: "Energy" }
    ]
  };
  
  return recommendations[topCategory] || recommendations["Stocks"];
};
