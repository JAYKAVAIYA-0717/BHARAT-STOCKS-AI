export interface StockData {
  time: string;
  price: number;
}

export interface MarketIndex {
  name: string;
  current: number;
  change: number;
  changePercent: number;
  data: StockData[];
}

export const MOCK_NIFTY_DATA: StockData[] = [
  { time: "09:15", price: 22150 },
  { time: "10:00", price: 22180 },
  { time: "11:00", price: 22120 },
  { time: "12:00", price: 22250 },
  { time: "13:00", price: 22310 },
  { time: "14:00", price: 22280 },
  { time: "15:00", price: 22350 },
  { time: "15:30", price: 22420 },
];

export const MOCK_SENSEX_DATA: StockData[] = [
  { time: "09:15", price: 73100 },
  { time: "10:00", price: 73250 },
  { time: "11:00", price: 73050 },
  { time: "12:00", price: 73400 },
  { time: "13:00", price: 73600 },
  { time: "14:00", price: 73500 },
  { time: "15:00", price: 73800 },
  { time: "15:30", price: 74050 },
];

export const TOP_GAINERS = [
  { symbol: "RELIANCE", price: 2985.40, change: 45.20, percent: 1.54 },
  { symbol: "TCS", price: 4120.15, change: 58.30, percent: 1.43 },
  { symbol: "HDFCBANK", price: 1450.20, change: 12.50, percent: 0.87 },
  { symbol: "INFY", price: 1620.45, change: 22.10, percent: 1.38 },
];

export const TOP_LOSERS = [
  { symbol: "ITC", price: 410.20, change: -8.40, percent: -2.01 },
  { symbol: "WIPRO", price: 480.15, change: -5.30, percent: -1.09 },
  { symbol: "SBIN", price: 760.45, change: -4.20, percent: -0.55 },
];

export const ALL_STOCKS = [
  // Nifty 50 / Indian Stocks
  { symbol: "RELIANCE", name: "Reliance Industries", exchange: "NSE", price: 2985.40, sector: "Energy" },
  { symbol: "TCS", name: "Tata Consultancy Services", exchange: "NSE", price: 4120.15, sector: "IT" },
  { symbol: "HDFCBANK", name: "HDFC Bank", exchange: "NSE", price: 1450.20, sector: "Finance" },
  { symbol: "INFY", name: "Infosys", exchange: "NSE", price: 1620.45, sector: "IT" },
  { symbol: "ICICIBANK", name: "ICICI Bank", exchange: "NSE", price: 1080.50, sector: "Finance" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel", exchange: "NSE", price: 1210.30, sector: "Telecom" },
  { symbol: "SBIN", name: "State Bank of India", exchange: "NSE", price: 760.45, sector: "Finance" },
  { symbol: "LICI", name: "LIC of India", exchange: "NSE", price: 940.20, sector: "Insurance" },
  { symbol: "ITC", name: "ITC Limited", exchange: "NSE", price: 410.20, sector: "FMCG" },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever", exchange: "NSE", price: 2350.15, sector: "FMCG" },
  { symbol: "LT", name: "Larsen & Toubro", exchange: "NSE", price: 3650.40, sector: "Construction" },
  { symbol: "BAJFINANCE", name: "Bajaj Finance", exchange: "NSE", price: 6580.25, sector: "Finance" },
  { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank", exchange: "NSE", price: 1740.10, sector: "Finance" },
  { symbol: "ADANIENT", name: "Adani Enterprises", exchange: "NSE", price: 3120.50, sector: "Metals" },
  { symbol: "AXISBANK", name: "Axis Bank", exchange: "NSE", price: 1050.35, sector: "Finance" },
  { symbol: "ASIANPAINT", name: "Asian Paints", exchange: "NSE", price: 2840.20, sector: "Chemicals" },
  { symbol: "MARUTI", name: "Maruti Suzuki", exchange: "NSE", price: 11500.40, sector: "Automobile" },
  { symbol: "SUNPHARMA", name: "Sun Pharma", exchange: "NSE", price: 1540.15, sector: "Healthcare" },
  { symbol: "TITAN", name: "Titan Company", exchange: "NSE", price: 3620.10, sector: "Consumer Durables" },
  { symbol: "ULTRACEMCO", name: "UltraTech Cement", exchange: "NSE", price: 9850.30, sector: "Construction" },
  // Global Stocks
  { symbol: "GOOGL", name: "Alphabet Inc.", exchange: "NASDAQ", price: 152.40, sector: "Technology" },
  { symbol: "AAPL", name: "Apple Inc.", exchange: "NASDAQ", price: 175.10, sector: "Technology" },
  { symbol: "MSFT", name: "Microsoft Corp.", exchange: "NASDAQ", price: 415.20, sector: "Technology" },
  { symbol: "AMZN", name: "Amazon.com Inc.", exchange: "NASDAQ", price: 178.35, sector: "Consumer Discretionary" },
  { symbol: "TSLA", name: "Tesla Inc.", exchange: "NASDAQ", price: 170.15, sector: "Automobile" },
  { symbol: "NVDA", name: "NVIDIA Corp.", exchange: "NASDAQ", price: 920.45, sector: "Technology" },
  { symbol: "META", name: "Meta Platforms Inc.", exchange: "NASDAQ", price: 495.20, sector: "Technology" },
];
