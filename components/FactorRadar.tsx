import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { FactorMetrics } from '../types';
import { Target, Crosshair } from 'lucide-react';

interface FactorRadarProps {
  factors: FactorMetrics;
  isDarkMode?: boolean;
}

const FactorRadar: React.FC<FactorRadarProps> = ({ factors, isDarkMode = true }) => {
  // Updated to full UPPERCASE names to match the technical/F1 theme
  const data = [
    { subject: 'MOMENTUM', A: factors.momentum, fullMark: 100 },
    { subject: 'VOLATILITY', A: factors.volatility, fullMark: 100 },
    { subject: 'TREND', A: factors.trendStrength, fullMark: 100 },
    { subject: 'LIQUIDITY', A: factors.liquidity, fullMark: 100 },
    { subject: 'RSI', A: factors.rsi, fullMark: 100 },
    { subject: 'BETA', A: (factors.beta / 3) * 100, fullMark: 100 },
  ];

  return (
    <div className="f1-border-corner p-0 rounded-lg h-full flex flex-col relative overflow-hidden transition-colors duration-300">
      
      {/* Scope Background Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20 flex items-center justify-center">
         <div className="w-[80%] h-[80%] border border-alpha-accent/30 rounded-full"></div>
         <div className="absolute w-full h-px bg-alpha-accent/30"></div>
         <div className="absolute h-full w-px bg-alpha-accent/30"></div>
      </div>

      <div className={`flex items-center justify-between px-3 py-2 border-b z-10 ${isDarkMode ? 'bg-black/60 border-white/10' : 'bg-white/60 border-black/5'}`}>
         <div className="flex items-center gap-2">
            <Crosshair size={12} className="text-alpha-accent" />
            <h3 className={`text-[10px] font-black italic uppercase tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>G-FORCE PLOT</h3>
         </div>
         <span className="text-[9px] text-alpha-accent font-mono">FACTOR LOAD</span>
      </div>

      <div className="flex-1 w-full min-h-[140px] z-10 p-2">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
            <PolarGrid stroke={isDarkMode ? "#333" : "#e0e0e0"} strokeOpacity={0.5} />
            <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: isDarkMode ? '#888' : '#666', fontSize: 10, fontFamily: 'monospace', fontWeight: 'bold' }} 
            />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Alpha Factors"
              dataKey="A"
              stroke="#8b5cf6"
              strokeWidth={2}
              fill="#8b5cf6"
              fillOpacity={0.3}
            />
            <Tooltip 
                contentStyle={{ 
                    backgroundColor: isDarkMode ? 'rgba(10,10,10,0.95)' : 'rgba(255,255,255,0.95)', 
                    border: isDarkMode ? '1px solid #333' : '1px solid #ccc',
                    borderRadius: '4px'
                }}
                itemStyle={{ color: '#8b5cf6', fontSize: '10px', fontFamily: 'monospace' }}
                labelStyle={{ display: 'none' }}
                formatter={(value: number) => [value.toFixed(1), 'Score']}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default FactorRadar;