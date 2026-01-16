import React, { useState, useMemo, useEffect } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { ChartDataPoint, TradeType, TimeRange } from '../types';
import { Repeat } from 'lucide-react';

interface EquityChartProps {
  data: ChartDataPoint[];
  isDarkMode?: boolean;
}

const EquityChart: React.FC<EquityChartProps> = ({ data, isDarkMode = true }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('1D');
  const [hoverData, setHoverData] = useState<ChartDataPoint | null>(null);
  const [displayMode, setDisplayMode] = useState<'EQUITY' | 'PRICE'>('EQUITY');
  
  // Determine which key to use based on mode
  const dataKey = displayMode === 'EQUITY' ? 'value' : 'price';

  // Get latest data point for default display
  const latestData = data[data.length - 1];
  
  // Logic to determine what to display in the big header
  const displayValue = hoverData ? hoverData[dataKey] : latestData?.[dataKey] || 0;
  const displayTime = hoverData ? new Date(hoverData.timestamp) : new Date(latestData?.timestamp || Date.now());
  
  // Calculate change
  const filteredData = useMemo(() => {
    if (timeRange === 'ALL') return data;
    const now = Date.now();
    const msToSubtract = {
      '1H': 60 * 60 * 1000, 
      '1D': 24 * 60 * 60 * 1000,
      '1W': 7 * 24 * 60 * 60 * 1000,
      '1M': 30 * 24 * 60 * 60 * 1000,
      '3M': 90 * 24 * 60 * 60 * 1000,
      'YTD': 180 * 24 * 60 * 60 * 1000,
    }[timeRange] || 0;

    const cutoff = now - msToSubtract;
    return data.filter(d => d.timestamp >= cutoff);
  }, [data, timeRange]);

  const startValue = filteredData.length > 0 ? filteredData[0][dataKey] : 0;
  const changeValue = displayValue - startValue;
  const changePercent = startValue === 0 ? 0 : (changeValue / startValue) * 100;

  // Reset hover when data updates
  useEffect(() => {
    if (!hoverData) return;
  }, [data]);

  const ranges: TimeRange[] = ['1H', '1D', '1W', '1M', '3M', 'YTD', 'ALL'];

  const formatXAxis = (tickItem: string) => {
    try {
        const date = new Date(tickItem);
        if (timeRange === 'ALL' || timeRange === 'YTD' || timeRange === '3M') {
           return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        }
        if (timeRange === '1M' || timeRange === '1W') {
           return date.toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' });
        }
        if (timeRange === '1H') {
            return date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second: '2-digit' });
        }
        return date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit' });
    } catch {
        return "";
    }
  };
  
  const formatYAxis = (val: number) => {
    if (displayMode === 'EQUITY') {
        return `${(val/1000).toFixed(0)}k`;
    }
    return val.toFixed(1);
  };

  const formatFullDate = (date: Date) => {
      if (timeRange === '1H' || timeRange === '1D') {
          return date.toLocaleTimeString([], { hour12: true, hour: 'numeric', minute:'2-digit', second:'2-digit' }) + ' ' + date.toLocaleDateString();
      }
      return date.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Custom Shape for Buy/Sell Markers
  const renderCustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (!payload.signal) return null;

    const isBuy = payload.signal === TradeType.BUY;
    const color = isBuy ? '#10b981' : '#f43f5e';
    const s = 4; 
    const isLive = timeRange === '1H';

    return (
        <g 
            className="cursor-pointer group"
            onMouseEnter={() => setHoverData(payload)}
        >
            {isLive && (
                <circle cx={cx} cy={cy} r={s} fill={color} fillOpacity={0.0} stroke={color} strokeWidth={1}>
                    <animate attributeName="r" from={s} to={s * 4} dur="1.5s" begin="0s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" begin="0s" repeatCount="indefinite" />
                    <animate attributeName="stroke-width" from="2" to="0" dur="1.5s" begin="0s" repeatCount="indefinite" />
                </circle>
            )}
            <circle cx={cx} cy={cy} r={12} fill="transparent" />
            <g className="transition-transform duration-200 group-hover:scale-150 origin-center" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                {isBuy ? (
                    <path 
                        d={`M${cx},${cy - s} L${cx - s},${cy + s} L${cx + s},${cy + s} Z`} 
                        fill={color} 
                        stroke={isDarkMode ? "#0a0a0a" : "#ffffff"}
                        strokeWidth={2}
                        paintOrder="stroke"
                    />
                ) : (
                    <path 
                        d={`M${cx},${cy + s} L${cx - s},${cy - s} L${cx + s},${cy - s} Z`} 
                        fill={color} 
                        stroke={isDarkMode ? "#0a0a0a" : "#ffffff"}
                        strokeWidth={2}
                        paintOrder="stroke"
                    />
                )}
            </g>
            <circle cx={cx} cy={cy} r={s + 4} fill={color} fillOpacity={0.6} className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none blur-[2px]" />
        </g>
    );
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload as ChartDataPoint;
      const val = d[dataKey] as number;
      
      return (
        <div className={`
            p-4 rounded-lg shadow-[0_20px_50px_-10px_rgba(0,0,0,0.5)] backdrop-blur-xl z-50 min-w-[240px] border
            ${isDarkMode ? 'bg-[#0a0a0a]/95 border-white/20' : 'bg-white/95 border-black/10'}
        `}>
           <div className={`flex justify-between items-baseline mb-3 border-b pb-2 ${isDarkMode ? 'border-white/10' : 'border-black/5'}`}>
              <span className={`text-[10px] font-mono tracking-wider uppercase ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                {new Date(d.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </span>
              <span className={`text-xs font-mono ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {new Date(d.timestamp).toLocaleTimeString([], { 
                    hour12: false, 
                    hour: '2-digit', 
                    minute:'2-digit',
                    second: timeRange === '1H' ? '2-digit' : undefined
                })}
              </span>
           </div>
           
           <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] text-alpha-accent font-bold tracking-wider">
                  {displayMode === 'EQUITY' ? 'EQUITY' : 'PRICE'}
              </span>
              <span className={`text-xl font-bold font-mono ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                ${val.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
              </span>
           </div>

           {d.signal && (
             <div className={`rounded border overflow-hidden relative mt-2 ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-black/5 border-black/5'}`}>
                 <div className={`px-3 py-1.5 flex items-center justify-between border-b ${isDarkMode ? 'border-white/5' : 'border-black/5'} ${d.signal === 'BUY' ? (isDarkMode ? 'bg-emerald-500/10' : 'bg-emerald-500/20') : (isDarkMode ? 'bg-rose-500/10' : 'bg-rose-500/20')}`}>
                     <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${d.signal === 'BUY' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${d.signal === 'BUY' ? (isDarkMode ? 'text-emerald-500' : 'text-emerald-700') : (isDarkMode ? 'text-rose-500' : 'text-rose-700')}`}>
                            {d.signal} EXECUTION
                        </span>
                     </div>
                 </div>

                 <div className="p-3 grid grid-cols-2 gap-y-3 gap-x-4 text-xs font-mono">
                     <div className={`col-span-2 flex flex-col gap-0.5 pb-2 border-b mb-1 ${isDarkMode ? 'border-white/5' : 'border-black/5'}`}>
                        <span className={`text-[9px] uppercase tracking-wider ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Executed At</span>
                        <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {new Date(d.timestamp).toLocaleString(undefined, { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric', 
                                hour: '2-digit', 
                                minute: '2-digit', 
                                second: '2-digit',
                                hour12: false 
                            })}
                        </span>
                     </div>

                     <div className="flex flex-col gap-0.5">
                        <span className={`text-[9px] uppercase tracking-wider ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Price</span>
                        <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>${d.tradePrice?.toFixed(2)}</span>
                     </div>
                     <div className="flex flex-col gap-0.5 text-right">
                        <span className={`text-[9px] uppercase tracking-wider ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Size</span>
                        <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{d.tradeQuantity?.toFixed(4)}</span>
                     </div>
                     
                     {d.tradePnl !== undefined && (
                        <div className={`col-span-2 pt-2 mt-1 border-t flex justify-between items-center ${isDarkMode ? 'border-white/10' : 'border-black/10'}`}>
                            <span className={`text-[9px] uppercase tracking-wider ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>Realized PnL</span>
                            <span className={`font-bold ${d.tradePnl >= 0 ? (isDarkMode ? 'text-alpha-success' : 'text-green-600') : (isDarkMode ? 'text-alpha-danger' : 'text-red-600')}`}>
                                {d.tradePnl > 0 ? '+' : ''}{d.tradePnl.toFixed(2)}
                            </span>
                        </div>
                     )}
                 </div>
             </div>
           )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full h-[500px] f1-border-corner rounded-lg flex flex-col relative shadow-2xl transition-colors duration-300">
      
      {/* Interactive Header */}
      <div className={`p-6 border-b z-20 ${isDarkMode ? 'bg-black/20 border-white/5' : 'bg-white/40 border-black/5'}`}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex-1">
                 <div className="flex items-center justify-between md:justify-start gap-4 mb-2">
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shadow-[0_0_10px_#8b5cf6] animate-pulse ${timeRange === '1H' ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-alpha-accent'}`}></span>
                        <h3 className={`text-xs font-black italic tracking-widest font-mono ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {displayMode === 'EQUITY' ? 'TQQQ TELEMETRY CURVE' : 'TQQQ PRICE ACTION'}
                        </h3>
                        {timeRange === '1H' && <span className="text-[9px] text-green-500 font-bold animate-pulse px-2 border border-green-500/30 rounded bg-green-500/10">LIVE FEED</span>}
                    </div>
                    {/* Mode Toggle Button */}
                    <button 
                        onClick={() => setDisplayMode(prev => prev === 'EQUITY' ? 'PRICE' : 'EQUITY')}
                        className={`flex items-center gap-2 px-2 py-1 border rounded text-[9px] font-bold uppercase tracking-wider transition-colors
                            ${isDarkMode ? 'bg-white/5 hover:bg-white/10 border-white/10 text-alpha-accent' : 'bg-black/5 hover:bg-black/10 border-black/10 text-alpha-accent'}
                        `}
                    >
                        <Repeat size={10} />
                        <span>{displayMode === 'EQUITY' ? 'VIEW PRICE' : 'VIEW EQUITY'}</span>
                    </button>
                 </div>
                 
                 <div className="flex items-baseline gap-4">
                    <h2 className={`text-4xl sm:text-5xl font-bold font-mono tracking-tighter ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        ${displayValue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </h2>
                    <div className={`flex items-center gap-1 text-lg font-bold font-mono ${changeValue >= 0 ? (isDarkMode ? 'text-alpha-success' : 'text-green-600') : (isDarkMode ? 'text-alpha-danger' : 'text-red-600')}`}>
                        <span>{changeValue >= 0 ? '+' : ''}{changeValue.toFixed(2)}</span>
                        <span>({changeValue >= 0 ? '+' : ''}{changePercent.toFixed(2)}%)</span>
                    </div>
                 </div>
                 
                 <div className={`text-xs font-mono mt-2 flex items-center gap-2 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    {formatFullDate(displayTime)}
                    {hoverData && hoverData.signal && (
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${hoverData.signal === TradeType.BUY ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'}`}>
                            {hoverData.signal} SIGNAL
                        </span>
                    )}
                 </div>
            </div>

            {/* Range Selectors */}
            <div className={`flex rounded-sm p-1 border backdrop-blur-md self-start md:self-center transition-colors ${isDarkMode ? 'bg-black/40 border-white/10' : 'bg-white/60 border-black/5'}`}>
                {ranges.map((r) => (
                    <button
                    key={r}
                    onClick={() => {
                        setTimeRange(r);
                        setHoverData(null); 
                    }}
                    className={`px-3 py-1.5 text-[10px] font-mono font-bold rounded-sm transition-all duration-300 ${
                        timeRange === r 
                        ? (isDarkMode ? 'bg-white/10 text-alpha-accent border-b-2 border-alpha-accent' : 'bg-black/10 text-alpha-accent border-b-2 border-alpha-accent')
                        : (isDarkMode ? 'text-gray-600 hover:text-gray-300 hover:bg-white/5' : 'text-gray-400 hover:text-gray-700 hover:bg-black/5')
                    }`}
                    >
                    {r}
                    </button>
                ))}
            </div>
        </div>
      </div>
      
      {/* Chart Area */}
      <div className="flex-1 w-full min-h-0 relative group">
        
        {/* Decorative Background Blur */}
        <div className={`absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-alpha-accent/5 rounded-full blur-[80px] -translate-x-1/2 -translate-y-1/2 pointer-events-none ${isDarkMode ? 'opacity-100' : 'opacity-50'}`}></div>

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart 
            data={filteredData} 
            margin={{ top: 20, right: 0, left: 0, bottom: 0 }}
            onMouseMove={(e) => {
                if (e.activePayload && e.activePayload.length > 0) {
                    setHoverData(e.activePayload[0].payload as ChartDataPoint);
                }
            }}
            onMouseLeave={() => {
                setHoverData(null);
            }}
          >
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={isDarkMode ? 0.4 : 0.2}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#222" : "#e5e5e5"} vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke={isDarkMode ? "#444" : "#ccc"} 
              tick={{fill: isDarkMode ? '#666' : '#999', fontSize: 10, fontFamily: 'monospace'}}
              tickFormatter={formatXAxis}
              minTickGap={60}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              height={30}
              dy={5}
            />
            <YAxis 
              orientation="right"
              stroke={isDarkMode ? "#444" : "#ccc"} 
              tick={{fill: isDarkMode ? '#444' : '#ccc', fontSize: 10, fontFamily: 'monospace'}} 
              domain={['auto', 'auto']}
              tickFormatter={formatYAxis}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip 
              content={<CustomTooltip />}
              cursor={{ stroke: 'rgba(139, 92, 246, 0.5)', strokeWidth: 1, strokeDasharray: '4 4' }}
              trigger="hover"
              isAnimationActive={true}
            />
            <Area 
              type="monotone" 
              dataKey={dataKey} 
              stroke="#8b5cf6" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorValue)" 
              animationDuration={500}
              isAnimationActive={false}
              dot={renderCustomDot} 
              activeDot={{ 
                r: 6, 
                fill: '#8b5cf6', 
                stroke: isDarkMode ? '#0a0a0a' : '#ffffff', 
                strokeWidth: 3 
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default EquityChart;