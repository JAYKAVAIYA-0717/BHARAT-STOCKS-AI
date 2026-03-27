
export const getISTTime = () => {
  const now = new Date();
  return new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
};

export const isMarketOpen = () => {
  const ist = getISTTime();
  const day = ist.getDay();
  const hours = ist.getHours();
  const minutes = ist.getMinutes();
  const timeInMinutes = hours * 60 + minutes;

  // Market is open Monday (1) to Friday (5)
  // Hours: 9:15 AM (555 mins) to 3:30 PM (930 mins)
  const isOpenDay = day >= 1 && day <= 5;
  const isOpenTime = timeInMinutes >= 555 && timeInMinutes <= 930;

  return isOpenDay && isOpenTime;
};

export const getMarketStatus = () => {
  const ist = getISTTime();
  const isOpen = isMarketOpen();
  
  if (isOpen) return "LIVE";
  
  const hours = ist.getHours();
  const minutes = ist.getMinutes();
  const timeInMinutes = hours * 60 + minutes;
  
  if (timeInMinutes < 555) return "PRE-MARKET";
  return "CLOSED";
};

export const simulatePriceChange = (currentPrice: number, volatility: number = 0.001) => {
  if (!isMarketOpen()) return currentPrice;
  const change = currentPrice * volatility * (Math.random() - 0.5) * 2;
  return parseFloat((currentPrice + change).toFixed(2));
};
