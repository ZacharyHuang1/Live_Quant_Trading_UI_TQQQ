import React from 'react';
import { Activity, DollarSign, Scale, Cpu, BarChart2, Zap } from 'lucide-react';
import { CurveMetrics, TradeMetrics, FeeMetrics } from '../types';

interface MetricsConsoleProps {
  curve: CurveMetrics;
  trade: TradeMetrics;
  fees: FeeMetrics;
  isDarkMode?: boolean;
}

const MetricsConsole: React.FC<MetricsConsoleProps> = ({ curve, trade, fees, isDarkMode = true }) => {
  
  // Reusable Telemetry Cell
  const TelemetryRow = ({ label, value, color, highlight = false }: any) => {
    // Default color logic
    const textColor = color ? color : (isDarkMode ? 'text-gray-300' : 'text-gray-800');
    
    return (
        <div className={`flex justify-between items-center py-2 px-3 border-b ${isDarkMode ? 'border-white/5' : 'border-black/5'} ${highlight ? (isDarkMode ? 'bg-white/5' : 'bg-black/5') : ''}`}>
            <span className={`text-[10px] font-mono uppercase tracking-wider ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>{label}</span>
            <span className={`text-sm font-mono font-bold ${textColor}`}>{value}</span>
        </div>
    );
  };

  const SectionHeader = ({ icon: Icon, title, sub }: any) => (
     <div className={`flex items-center justify-between px-3 py-2 border-y f1-header-stripe ${isDarkMode ? 'border-white/10' : 'border-black/5'}`}>
        <div className="flex items-center gap-2">
            <Icon size={12} className="text-alpha-accent" />
            <span className={`text-[10px] font-bold font-mono uppercase tracking-[0.2em] ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{title}</span>
        </div>
        <span className="text-[9px] text-alpha-accent/70 font-mono tracking-widest">{sub}</span>
     </div>
  );

  return (
    <div className="f1-border-corner rounded-lg overflow-hidden transition-colors duration-300">
       <div className={`px-4 py-3 border-b flex items-center justify-between ${isDarkMode ? 'bg-black/60 border-white/10' : 'bg-white/60 border-black/5'}`}>
           <div className="flex items-center gap-2">
                <Zap size={14} className="text-alpha-accent" />
                <h3 className={`text-xs font-black italic font-mono tracking-[0.2em] ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>LIVE TELEMETRY</h3>
           </div>
           <div className="flex items-center gap-2">
               <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
               <div className={`text-[10px] font-mono font-bold ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>DATA STREAM: <span className={isDarkMode ? 'text-white' : 'text-black'}>OPTIMAL</span></div>
           </div>
       </div>

       <div className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${isDarkMode ? 'divide-white/10' : 'divide-black/5'}`}>
            
            {/* SECTOR 1: CURVE PERFORMANCE */}
            <div className="flex flex-col">
                <SectionHeader icon={Activity} title="SECTOR 1" sub="PERFORMANCE" />
                <div className={`flex-1 ${isDarkMode ? 'bg-black/20' : 'bg-white/20'}`}>
                    <TelemetryRow label="Net Profit" value={`$${curve.netProfit.toLocaleString()}`} color={curve.netProfit >= 0 ? 'text-alpha-success' : 'text-alpha-danger'} highlight />
                    <TelemetryRow label="Total Return" value={`${(curve.totalReturn * 100).toFixed(2)}%`} color="text-alpha-accent" />
                    <TelemetryRow label="Annualized (CAGR)" value={`${(curve.annualizedReturn * 100).toFixed(2)}%`} />
                    <TelemetryRow label="Sharpe (Daily)" value={curve.sharpe.toFixed(3)} />
                    <TelemetryRow label="Sharpe (Ann)" value={curve.sharpeAnnualized.toFixed(2)} color="text-blue-500" />
                    <TelemetryRow label="Max Drawdown" value={`${(curve.maxDrawdown * 100).toFixed(2)}%`} color="text-alpha-danger" />
                </div>
            </div>

            {/* SECTOR 2: TRADE STATISTICS */}
            <div className="flex flex-col">
                <SectionHeader icon={Scale} title="SECTOR 2" sub="EXECUTION" />
                <div className={`flex-1 ${isDarkMode ? 'bg-black/20' : 'bg-white/20'}`}>
                    <TelemetryRow label="Win Rate" value={`${(trade.winRate * 100).toFixed(1)}%`} color="text-alpha-warning" highlight />
                    <TelemetryRow label="Profit Factor" value={trade.profitFactor.toFixed(2)} color="text-blue-500" />
                    <TelemetryRow label="Total Trades" value={trade.nWins + trade.nLosses} />
                    <TelemetryRow label="Wins" value={trade.nWins} color="text-alpha-success" />
                    <TelemetryRow label="Losses" value={trade.nLosses} color="text-alpha-danger" />
                    <TelemetryRow label="Avg Trade PnL" value={`$${((curve.grossPnL) / (trade.nWins + trade.nLosses || 1)).toFixed(2)}`} />
                </div>
            </div>

            {/* SECTOR 3: COST & CAPITAL */}
            <div className="flex flex-col">
                 <SectionHeader icon={DollarSign} title="SECTOR 3" sub="FUEL / CAPITAL" />
                 <div className={`flex-1 ${isDarkMode ? 'bg-black/20' : 'bg-white/20'}`}>
                    <TelemetryRow label="Initial Equity" value={`$${curve.initialEquity.toLocaleString()}`} highlight />
                    <TelemetryRow label="Final Equity" value={`$${curve.finalEquity.toLocaleString()}`} color={isDarkMode ? "text-white" : "text-black"} />
                    <TelemetryRow label="Gross PnL" value={`$${curve.grossPnL.toLocaleString()}`} />
                    <TelemetryRow label="Total Fees" value={`$${fees.totalFees.toFixed(2)}`} color="text-red-500" />
                    <TelemetryRow label="Fee % (Gross)" value={`${(fees.feePctOfGrossProfit * 100).toFixed(3)}%`} />
                    <TelemetryRow label="Fee % (Net)" value={`${(fees.feePctOfNetProfit * 100).toFixed(3)}%`} />
                 </div>
            </div>
       </div>
    </div>
  );
};

export default MetricsConsole;