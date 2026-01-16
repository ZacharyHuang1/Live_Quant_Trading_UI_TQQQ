import React from 'react';
import { Radio, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { NewsItem } from '../types';

interface TrendingFeedProps {
  news: NewsItem[];
  isDarkMode?: boolean;
}

const TrendingFeed: React.FC<TrendingFeedProps> = ({ news, isDarkMode = true }) => {
  return (
    <div className="f1-border-corner p-0 rounded-lg h-full flex flex-col transition-colors duration-300">
       <div className={`flex items-center justify-between px-3 py-2 border-b ${isDarkMode ? 'bg-black/60 border-white/10' : 'bg-white/60 border-black/5'}`}>
        <div className="flex items-center gap-2">
            <Radio size={14} className="text-alpha-accent animate-pulse" />
            <h3 className={`text-[10px] font-black italic uppercase tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>RACE CONTROL</h3>
        </div>
        <div className="flex gap-1 items-center">
             <span className="text-[9px] text-gray-500 font-mono mr-1">CH. 1</span>
             <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
        </div>
      </div>
      
      <div className="space-y-0 overflow-y-auto custom-scrollbar flex-1 max-h-[200px] p-2">
        {news.map((item, idx) => (
            <div key={item.id} className={`flex gap-2 p-2 border-b transition-colors group ${isDarkMode ? 'border-white/5 hover:bg-white/5' : 'border-black/5 hover:bg-black/5'}`}>
                <div className="min-w-[30px] text-[9px] text-gray-500 font-mono pt-1">L{Math.floor(Math.random() * 50) + 1}</div>
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                        <span className={`text-[9px] font-bold px-1 rounded-sm ${
                            item.sentiment === 'positive' ? 'bg-green-500/20 text-green-600' : 
                            item.sentiment === 'negative' ? 'bg-red-500/20 text-red-600' : 
                            (isDarkMode ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-200 text-gray-600')
                        }`}>
                            {item.sentiment === 'positive' ? 'INFO' : item.sentiment === 'negative' ? 'FLAG' : 'NOTE'}
                        </span>
                        <span className="text-[9px] text-alpha-accent font-mono uppercase tracking-wider">[{item.source}]</span>
                    </div>
                    <div className={`text-xs font-mono leading-tight ${isDarkMode ? 'text-gray-300 group-hover:text-white' : 'text-gray-700 group-hover:text-black'}`}>
                        {item.title}
                    </div>
                </div>
                {/* Trend Indicator at right side */}
                <div className="self-center pl-2 opacity-70 group-hover:opacity-100 transition-opacity">
                    {item.sentiment === 'positive' && (
                        <TrendingUp size={16} className="text-emerald-500" />
                    )}
                    {item.sentiment === 'negative' && (
                        <TrendingDown size={16} className="text-rose-500" />
                    )}
                    {item.sentiment === 'neutral' && (
                        <Minus size={16} className="text-gray-500" />
                    )}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default TrendingFeed;