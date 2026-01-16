import React, { useEffect, useState } from 'react';
import { 
  BrainCircuit,
  Settings,
  Zap,
  Activity,
  Radio,
  Wifi,
  Sun,
  Moon
} from 'lucide-react';
import { generateMockData } from './services/mockDataService';
import { AlphaState, ChartDataPoint, TradeType, Trade } from './types';
import VixWidget from './components/VixWidget';
import EquityChart from './components/EquityChart';
import FactorRadar from './components/FactorRadar';
import TrendingFeed from './components/TrendingFeed';
import AiCommandCenter from './components/AiCommandCenter';
import MetricsConsole from './components/MetricsConsole';
import TradeLog from './components/TradeLog';

const App = () => {
  const [data, setData] = useState<AlphaState | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Toggle Theme Class on HTML element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Initialization and Simulation Loop
  useEffect(() => {
    // Initial Load
    setData(generateMockData());

    // Simulate "Real-time" updates
    const interval = setInterval(() => {
      setData(prev => {
        if (!prev) return generateMockData();
        const newData = { ...prev };
        
        // 1. Simulate VIX Movement (Mean reversion)
        const meanVix = 20;
        const speed = 0.05;
        const shock = (Math.random() - 0.5) * 1.5;
        newData.currentVix = Math.max(10, Math.min(60, prev.currentVix + speed * (meanVix - prev.currentVix) + shock));

        // 2. Generate Next Tick for Equity Curve
        const lastPoint = prev.equityCurve[prev.equityCurve.length - 1];
        const now = Date.now();
        
        const vol = 0.0005; // volatility per tick
        const change = (Math.random() - 0.5) * vol * 2; 
        // Add slight drift based on VIX (lower VIX = positive drift usually)
        const drift = (25 - newData.currentVix) * 0.00002; 
        
        const newValue = Math.max(0, lastPoint.value * (1 + change + drift));
        const newPrice = Math.max(0, lastPoint.price * (1 + change + drift));

        let signal: TradeType | undefined;
        // Random trade generation (approx 1 every 20-30 seconds)
        if (Math.random() > 0.95) {
             signal = Math.random() > 0.5 ? TradeType.BUY : TradeType.SELL;
        }

        const newPoint: ChartDataPoint = {
             time: new Date(now).toISOString(),
             displayTime: "", // Handled in chart
             timestamp: now,
             value: newValue,
             price: newPrice,
             signal: signal,
             tradePrice: signal ? newPrice : undefined,
             tradeQuantity: signal ? (newValue / newPrice) : undefined,
             tradePnl: signal === TradeType.SELL ? (Math.random() - 0.45) * 500 : undefined
        };
        
        // Append to curve (limit size for performance, keep last 2000 points)
        const newCurve = [...prev.equityCurve, newPoint];
        if (newCurve.length > 2000) newCurve.shift();
        newData.equityCurve = newCurve;

        // Add to trade log if signal
        if (signal) {
            const newTrade: Trade = {
                id: `live_${now}`,
                timestamp: now,
                type: signal,
                price: newPrice,
                quantity: newValue / newPrice,
                pnl: newPoint.tradePnl
            };
            newData.trades = [newTrade, ...prev.trades].slice(0, 100); // Keep recent 100 trades
        }

        // Update basic metrics
        newData.curveMetrics = {
            ...prev.curveMetrics,
            finalEquity: newValue,
            netProfit: newValue - prev.curveMetrics.initialEquity,
            totalReturn: (newValue - prev.curveMetrics.initialEquity) / prev.curveMetrics.initialEquity
        };

        setLastUpdate(new Date(now));
        return newData;
      });
    }, 1000); // 1s ticks for live feel

    return () => clearInterval(interval);
  }, []);

  if (!data) return (
    <div className="h-screen w-full bg-gray-100 dark:bg-black flex items-center justify-center dark:text-alpha-accent text-alpha-accent font-mono animate-pulse text-xs tracking-[0.2em]">
        INITIALIZING TELEMETRY...
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-[#050505] tech-grid-bg text-gray-900 dark:text-gray-200 pb-12 font-mono selection:bg-alpha-accent selection:text-white overflow-x-hidden transition-colors duration-300">
      
      {/* Navbar: Pit Wall Header */}
      <nav className="border-b border-black/5 dark:border-white/10 bg-white/80 dark:bg-black/80 backdrop-blur-md sticky top-0 z-40 transition-colors duration-300">
        <div className="max-w-[1920px] mx-auto h-16 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
             <div className="flex flex-col">
                 <h1 className="text-xl font-black italic tracking-tighter text-gray-900 dark:text-white transform -skew-x-12">
                    <span className="text-alpha-accent">PROJECT</span> ALPHA <span className="text-gray-500 text-sm not-italic font-normal ml-1">STRAT</span>
                 </h1>
                 <div className="h-0.5 w-full bg-gradient-to-r from-alpha-accent to-transparent mt-1"></div>
             </div>
             <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded skew-x-[-12deg]">
                 <span className="text-[10px] text-alpha-accent font-bold skew-x-[12deg]">TQQQ QUANT PROTOCOL</span>
             </div>
          </div>

          {/* Track Status Center */}
          <div className="hidden lg:flex flex-col items-center">
             <div className="text-[10px] text-gray-500 tracking-[0.3em] font-bold mb-1">TRACK STATUS</div>
             <div className="flex items-center gap-3 bg-white dark:bg-black border border-black/10 dark:border-white/10 px-4 py-1 rounded-sm shadow-sm dark:shadow-none">
                 <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    <span className="text-xs font-bold text-green-500">GREEN FLAG</span>
                 </div>
                 <div className="w-px h-3 bg-black/10 dark:bg-white/20"></div>
                 <span className="text-xs text-gray-500 dark:text-gray-400">SESSION: <span className="text-gray-900 dark:text-white">LIVE</span></span>
             </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
                {/* Connectivity Status */}
                <div className="flex items-center gap-2 text-[10px] text-emerald-600 dark:text-emerald-500 font-bold tracking-widest uppercase mb-0.5">
                    <Wifi size={12} className="text-emerald-600 dark:text-emerald-500 animate-pulse" />
                    SYSTEM ONLINE
                </div>
                {/* Date and Time */}
                <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-white tracking-widest font-mono">
                    <span className="text-gray-500">{lastUpdate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()}</span>
                    <span className="w-px h-3 bg-black/10 dark:bg-white/20"></span>
                    <span>{lastUpdate.toLocaleTimeString([], {hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit'})} UTC</span>
                </div>
            </div>
            
            {/* Theme Toggle */}
            <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-gray-600 dark:text-gray-300"
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button 
                onClick={() => setIsAiModalOpen(true)}
                className="group relative px-5 py-2 overflow-hidden bg-alpha-accent/10 border border-alpha-accent/50 hover:bg-alpha-accent/20 transition-all rounded-sm"
            >
                <div className="absolute inset-0 w-1 bg-alpha-accent transition-all group-hover:w-full opacity-10"></div>
                <div className="flex items-center gap-2 relative z-10 text-xs font-bold text-alpha-accent tracking-widest">
                    <BrainCircuit size={14} />
                    <span>STRATEGY</span>
                </div>
            </button>
          </div>
        </div>
        {/* Decorative Line */}
        <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-alpha-accent/50 to-transparent"></div>
      </nav>

      <main className="max-w-[1920px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* TOP ROW: TELEMETRY & CHART */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[500px]">
            
            {/* Left Col: HUD (Width 3) */}
            <div className="lg:col-span-3 flex flex-col gap-6 h-full">
                <div className="flex-none">
                     <VixWidget value={data.currentVix} isDarkMode={isDarkMode} />
                </div>
                <div className="flex-1 min-h-0 grid grid-rows-2 gap-6">
                     <FactorRadar factors={data.factors} isDarkMode={isDarkMode} />
                     <TrendingFeed news={data.trendingNews} isDarkMode={isDarkMode} />
                </div>
            </div>

            {/* Middle Col: MAIN CHART (Width 9) */}
            <div className="lg:col-span-9 h-[500px] lg:h-full">
                <EquityChart data={data.equityCurve} isDarkMode={isDarkMode} />
            </div>
        </div>

        {/* MIDDLE ROW: SECTOR TIMING (METRICS) */}
        <div className="w-full">
            <MetricsConsole 
                curve={data.curveMetrics} 
                trade={data.tradeMetrics} 
                fees={data.feeMetrics} 
                isDarkMode={isDarkMode}
            />
        </div>

        {/* BOTTOM ROW: LAP DATA (LOGS) */}
        <div className="w-full">
            <TradeLog trades={data.trades} isDarkMode={isDarkMode} />
        </div>

      </main>

      <AiCommandCenter 
        isOpen={isAiModalOpen} 
        onClose={() => setIsAiModalOpen(false)} 
        data={data}
        isDarkMode={isDarkMode}
      />
    </div>
  );
};

export default App;