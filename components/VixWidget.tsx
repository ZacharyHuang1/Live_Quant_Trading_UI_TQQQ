import React from 'react';

interface VixWidgetProps {
  value: number;
  isDarkMode?: boolean;
}

const VixWidget: React.FC<VixWidgetProps> = ({ value, isDarkMode = true }) => {
  // Logic:
  // Green Zone: VIX < 20 (Safe / Low Vol)
  // Yellow Zone: 20 <= VIX < 30 (Caution / Med Vol)
  // Red Zone: VIX >= 30 (Danger / High Vol)
  
  const isGreen = value < 20;
  const isYellow = value >= 20 && value < 30;
  const isRed = value >= 30;

  // Helper for light styling to reduce repetition and ensure consistency
  const renderLight = (type: 'green' | 'yellow' | 'red', active: boolean) => {
    
    // Configuration for active states
    const activeConfig = {
        green: 'bg-emerald-500 border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.8)] scale-105 z-10',
        yellow: 'bg-amber-400 border-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.8)] scale-105 z-10',
        red: 'bg-rose-500 border-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.8)] scale-105 z-10 animate-pulse'
    };

    // Configuration for inactive states (The "lens" look when off)
    // Now that housing is dark in both modes, we want dark lenses that look like unlit glass.
    const inactiveConfig = isDarkMode 
        ? 'bg-[#1a1a1a] border-[#262626] opacity-50' // Night: Dark lens, faint border
        : 'bg-[#2a2a2a] border-[#333] shadow-inner'; // Day: Slightly lighter dark lens for visibility

    const baseClasses = "w-12 h-12 sm:w-14 sm:h-14 rounded-full border-[3px] transition-all duration-300 flex items-center justify-center relative";
    
    // Text color logic: Housing is dark in both modes now, so text must be light to contrast with the dark housing.
    const labelColorActive = type === 'green' ? 'text-emerald-500' : type === 'yellow' ? 'text-amber-500' : 'text-rose-500';
    const labelColorInactive = isDarkMode ? 'text-gray-700' : 'text-gray-500';

    return (
        <div className="flex flex-col items-center gap-2 group flex-1">
             <div className={`${baseClasses} ${active ? activeConfig[type] : inactiveConfig}`}>
                 {/* Inner reflection/gloss for realism */}
                 <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none"></div>
                 
                 {/* Active core brightness */}
                 {active && <div className="w-2/3 h-2/3 rounded-full bg-white/20 blur-sm"></div>}
             </div>
             <span className={`text-[9px] font-bold tracking-widest transition-colors ${active ? labelColorActive : labelColorInactive}`}>
                 {type === 'green' ? 'LOW' : type === 'yellow' ? 'MED' : 'HIGH'}
             </span>
        </div>
    );
  };

  return (
    <div className="f1-border-corner p-5 rounded-lg relative overflow-hidden flex flex-col gap-4 shadow-2xl transition-colors duration-500">
      
      {/* Background Ambient Effect */}
      <div className={`absolute top-0 right-0 w-[300px] h-[300px] bg-gradient-to-br rounded-full blur-[100px] opacity-10 pointer-events-none transition-colors duration-700
          ${isGreen ? 'from-emerald-500 to-transparent' : isYellow ? 'from-amber-500 to-transparent' : 'from-rose-600 to-transparent'}`}
      />

      {/* Numerical Display Header */}
      <div className="flex justify-between items-end relative z-10">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isGreen ? 'bg-emerald-500' : isYellow ? 'bg-amber-500' : 'bg-rose-500'}`}></span>
                <span className={`text-[10px] font-mono font-bold uppercase tracking-[0.3em] ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>VOLATILITY INDEX</span>
            </div>
            <div className="flex items-baseline gap-2">
                <span className={`text-5xl font-black italic font-mono tracking-tighter drop-shadow-2xl transition-colors duration-300
                    ${isGreen ? 'text-emerald-500' : isYellow ? 'text-amber-500' : 'text-rose-600'}`}>
                    {value.toFixed(2)}
                </span>
                <span className={`text-xs font-mono ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>PTS</span>
            </div>
        </div>
        
        <div className="text-right">
             <div className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded backdrop-blur-md transition-colors duration-300 border
                ${isGreen ? 'text-emerald-600 border-emerald-500/30 bg-emerald-500/10' : 
                  isYellow ? 'text-amber-600 border-amber-500/30 bg-amber-500/10' : 
                  'text-rose-600 border-rose-500/30 bg-rose-500/10'}`}>
                 {isGreen ? 'MARKET STABLE' : isYellow ? 'ELEVATED RISK' : 'EXTREME DANGER'}
             </div>
        </div>
      </div>

      {/* Traffic Light System */}
      <div className={`flex-1 rounded-xl border p-4 flex items-center justify-around relative shadow-inner gap-2 transition-colors duration-500
          ${isDarkMode 
            ? 'bg-[#0f0f0f] border-white/5 shadow-[inset_0_4px_15px_rgba(0,0,0,0.8)]' // Night Mode: Stealthy dark housing
            : 'bg-[#1a1a1a] border-black/10 shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]' // Day Mode: Dark housing to resemble physical device
          }
      `}>
          {renderLight('green', isGreen)}
          {renderLight('yellow', isYellow)}
          {renderLight('red', isRed)}
      </div>
    </div>
  );
};

export default VixWidget;