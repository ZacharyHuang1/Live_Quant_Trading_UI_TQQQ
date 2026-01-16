export enum TradeType {
  BUY = 'BUY',
  SELL = 'SELL'
}

export type TimeRange = '1H' | '1D' | '1W' | '1M' | '3M' | 'YTD' | 'ALL';

export interface Trade {
  id: string;
  timestamp: number;
  type: TradeType;
  price: number;
  quantity: number;
  pnl?: number;
}

export interface CurveMetrics {
  maxDrawdown: number;
  sharpe: number;
  sharpeAnnualized: number;
  annualizedReturn: number;
  totalReturn: number;
  netProfit: number;
  grossPnL: number;
  initialEquity: number;
  finalEquity: number;
}

export interface TradeMetrics {
  winRate: number;
  nWins: number;
  nLosses: number;
  profitFactor: number;
}

export interface FeeMetrics {
  totalFees: number;
  feePctOfGrossProfit: number;
  feePctOfAbsGrossPnL: number;
  feePctOfNetProfit: number;
}

export interface ChartDataPoint {
  time: string; // ISO String
  displayTime: string; // Formatted for X-Axis
  timestamp: number;
  value: number;
  price: number;
  signal?: TradeType;
  // Execution details for tooltip
  tradePrice?: number;
  tradeQuantity?: number;
  tradePnl?: number;
}

export interface FactorMetrics {
  momentum: number;
  volatility: number;
  trendStrength: number;
  liquidity: number;
  rsi: number;
  beta: number;
}

export interface NewsItem {
  id: string;
  title: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  source: string;
  time: string;
}

export interface AlphaState {
  currentVix: number;
  equityCurve: ChartDataPoint[];
  trades: Trade[];
  curveMetrics: CurveMetrics;
  tradeMetrics: TradeMetrics;
  feeMetrics: FeeMetrics;
  factors: FactorMetrics;
  trendingNews: NewsItem[];
}

export enum AIServiceProvider {
  GEMINI = 'GEMINI',
  OPENAI = 'OPENAI',
  ANTHROPIC = 'ANTHROPIC'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}