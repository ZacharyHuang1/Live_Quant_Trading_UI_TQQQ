import { AlphaState, TradeType, ChartDataPoint, Trade, FactorMetrics, NewsItem } from '../types';

const INITIAL_EQUITY = 100000;
const FEE_BPS = 0.0005; // 5 bps for HFT

export const generateMockData = (): AlphaState => {
  const points: ChartDataPoint[] = [];
  const trades: Trade[] = [];
  
  let currentEquity = INITIAL_EQUITY;
  let currentPrice = 65.00;
  let position = 0;
  let grossPnL = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let totalFees = 0;
  let nWins = 0;
  let nLosses = 0;
  let peakEquity = INITIAL_EQUITY;
  let maxDrawdown = 0;
  
  // We simulate a full year of data + high resolution recent data
  // 1000 points total.
  // 0-800: Daily/Hourly history (spanning 365 days)
  // 800-1000: High frequency recent history (last 2 hours)
  
  const totalPoints = 1000;
  const hftCutoff = 800;
  const returns: number[] = [];
  
  const now = new Date();
  
  for (let i = 0; i < totalPoints; i++) {
    const isHftZone = i > hftCutoff; 
    
    // Volatility adjustment
    const volMult = isHftZone ? 0.05 : 0.8; 
    const volatility = 0.015 * volMult; 
    const drift = 0.0002;
    const tickReturn = (Math.random() - 0.5 + drift) * volatility * 2;
    
    currentPrice = currentPrice * (1 + tickReturn);
    
    // Accurate Time Spacing Calculation
    const date = new Date(now.getTime());
    
    if (isHftZone) {
        // Map last 200 points to the last 240 minutes (approx)
        const minutesBack = (totalPoints - i) * 1.2; 
        date.setMinutes(date.getMinutes() - minutesBack);
    } else {
        // Map first 800 points to the previous 365 days
        const daysBack = ((hftCutoff - i) / hftCutoff) * 365;
        const hoursBuffer = 5; 
        date.setDate(date.getDate() - daysBack);
        date.setHours(date.getHours() - hoursBuffer);
    }
    
    const timeStr = date.toISOString();
    
    let signal: TradeType | undefined = undefined;
    let tradePriceVal: number | undefined = undefined;
    let tradeQtyVal: number | undefined = undefined;
    let tradePnlVal: number | undefined = undefined;
    
    // Trade Logic
    const tradeChance = isHftZone ? 0.05 : 0.005;
    
    if (Math.random() < tradeChance) {
      const tradeSize = 0.5;
      const tradeValue = currentEquity * tradeSize; 
      const tradeFee = tradeValue * FEE_BPS;
      totalFees += tradeFee;
      currentEquity -= tradeFee;

      if (position === 0) {
        signal = TradeType.BUY;
        const quantity = tradeValue / currentPrice;
        position = quantity;
        
        tradePriceVal = currentPrice;
        tradeQtyVal = quantity;

        trades.push({
          id: `tr_${i}`,
          timestamp: date.getTime(),
          type: TradeType.BUY,
          price: currentPrice,
          quantity: position
        });
      } else {
        signal = TradeType.SELL;
        const sellValue = position * currentPrice;
        const pnl = sellValue - (tradeValue);
        
        tradePriceVal = currentPrice;
        tradeQtyVal = position;
        tradePnlVal = pnl;

        grossPnL += pnl;
        if (pnl > 0) {
          grossProfit += pnl;
          nWins++;
        } else {
          grossLoss += Math.abs(pnl);
          nLosses++;
        }
        
        trades.push({
          id: `tr_${i}`,
          timestamp: date.getTime(),
          type: TradeType.SELL,
          price: currentPrice,
          quantity: position,
          pnl: pnl
        });
        position = 0;
      }
    }

    if (position > 0) {
       currentEquity = currentEquity * (1 + (position > 0 ? tickReturn : 0));
    }
    
    if (i > 0) returns.push(currentEquity / points[i-1].value - 1);
    
    peakEquity = Math.max(peakEquity, currentEquity);
    const dd = (currentEquity - peakEquity) / peakEquity;
    maxDrawdown = Math.min(maxDrawdown, dd);

    points.push({
      time: timeStr,
      displayTime: "", // Handled in chart
      timestamp: date.getTime(),
      value: currentEquity,
      price: currentPrice,
      signal,
      tradePrice: tradePriceVal,
      tradeQuantity: tradeQtyVal,
      tradePnl: tradePnlVal
    });
  }

  // Factors
  const factors: FactorMetrics = {
    momentum: 75 + Math.random() * 20,
    volatility: 45 + Math.random() * 30,
    trendStrength: 60 + Math.random() * 30,
    liquidity: 85 + Math.random() * 10,
    rsi: 40 + Math.random() * 40,
    beta: 2.8 + Math.random() * 0.4
  };

  // News
  const newsHeadlines = [
    { t: "Algo HFT Volume Spikes in TQQQ", s: "neutral" },
    { t: "Rate Cuts Priced In: Risk On", s: "positive" },
    { t: "Gamma Squeeze Detected at $65 Strike", s: "positive" },
    { t: "VIX Term Structure Inversion", s: "negative" },
    { t: "Institutional Outflows in Semis", s: "negative" }
  ];

  const trendingNews: NewsItem[] = Array.from({ length: 6 }).map((_, i) => {
    const item = newsHeadlines[Math.floor(Math.random() * newsHeadlines.length)];
    return {
      id: `news_${i}`,
      title: item.t,
      sentiment: item.s as 'positive' | 'negative' | 'neutral',
      source: ['DarkPool', 'QuantWire', 'Bloomberg', 'Benzinga'][Math.floor(Math.random() * 4)],
      time: `${Math.floor(Math.random() * 59) + 1}m ago`
    };
  });

  // Basic stats
  const meanReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
  const stdReturn = Math.sqrt(returns.map(x => Math.pow(x - meanReturn, 2)).reduce((a, b) => a + b, 0) / returns.length);
  const sharpe = stdReturn === 0 ? 0 : meanReturn / stdReturn;
  const sharpeAnnualized = sharpe * Math.sqrt(252); 

  return {
    currentVix: 18 + Math.random() * 5,
    equityCurve: points,
    trades: trades.reverse(),
    factors,
    trendingNews,
    curveMetrics: {
      maxDrawdown,
      sharpe,
      sharpeAnnualized,
      annualizedReturn: Math.pow((currentEquity / INITIAL_EQUITY), 1) - 1,
      totalReturn: (currentEquity - INITIAL_EQUITY) / INITIAL_EQUITY,
      netProfit: currentEquity - INITIAL_EQUITY,
      grossPnL,
      initialEquity: INITIAL_EQUITY,
      finalEquity: currentEquity
    },
    tradeMetrics: {
      winRate: (nWins + nLosses) === 0 ? 0 : nWins / (nWins + nLosses),
      nWins,
      nLosses,
      profitFactor: grossLoss === 0 ? grossProfit : grossProfit / grossLoss
    },
    feeMetrics: {
      totalFees,
      feePctOfGrossProfit: grossProfit === 0 ? 0 : totalFees / grossProfit,
      feePctOfAbsGrossPnL: (grossProfit + grossLoss) === 0 ? 0 : totalFees / (grossProfit + grossLoss),
      feePctOfNetProfit: (currentEquity - INITIAL_EQUITY) === 0 ? 0 : totalFees / (currentEquity - INITIAL_EQUITY)
    }
  };
};