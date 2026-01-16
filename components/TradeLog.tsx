import React, { useState } from 'react';
import { Timer, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, History } from 'lucide-react';
import { Trade } from '../types';

interface TradeLogProps {
  trades: Trade[];
  isDarkMode?: boolean;
}

const ITEMS_PER_PAGE = 10;

const TradeLog: React.FC<TradeLogProps> = ({ trades, isDarkMode = true }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(trades.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentTrades = trades.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <div className="f1-border-corner rounded-lg overflow-hidden flex flex-col transition-colors duration-300">
        {/* Header */}
        <div 
            className={`px-4 py-3 border-b flex items-center justify-between cursor-pointer transition-colors ${isDarkMode ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-black/5 border-black/5 hover:bg-black/10'}`}
            onClick={() => setIsOpen(!isOpen)}
        >
             <div className="flex items-center gap-2">
                <History size={16} className="text-alpha-accent" />
                <h3 className={`text-xs font-black italic uppercase tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>LAP HISTORY / STINTS ({trades.length})</h3>
             </div>
             {isOpen ? <ChevronUp size={16} className="text-gray-500"/> : <ChevronDown size={16} className="text-gray-500"/>}
        </div>

        {/* Content */}
        {isOpen && (
            <div className="flex-1 flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                        <thead>
                            <tr className={`uppercase tracking-wider border-b f1-header-stripe ${isDarkMode ? 'bg-black/40 text-gray-500 border-white/10' : 'bg-gray-100 text-gray-600 border-black/5'}`}>
                                <th className="p-3 pl-4 font-bold text-[10px]">Time Stamp</th>
                                <th className="p-3 font-bold text-[10px]">Action</th>
                                <th className="p-3 font-bold text-[10px]">Price</th>
                                <th className="p-3 font-bold text-[10px]">Size</th>
                                <th className="p-3 font-bold text-[10px] text-right pr-4">Delta (P&L)</th>
                            </tr>
                        </thead>
                        <tbody className={`divide-y ${isDarkMode ? 'divide-white/5' : 'divide-black/5'}`}>
                            {currentTrades.map((trade) => (
                                <tr key={trade.id} className={`transition-colors group ${isDarkMode ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}>
                                    <td className={`p-3 pl-4 text-alpha-accent font-bold whitespace-nowrap ${isDarkMode ? 'group-hover:text-white' : 'group-hover:text-black'}`}>
                                        {new Date(trade.timestamp).toLocaleString(undefined, {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit',
                                            hour12: false
                                        })}
                                    </td>
                                    <td className="p-3">
                                        <span className={`px-2 py-0.5 rounded-sm text-[9px] font-bold uppercase tracking-wider ${trade.type === 'BUY' ? 'bg-alpha-success/20 text-alpha-success border border-alpha-success/30' : 'bg-alpha-danger/20 text-alpha-danger border border-alpha-danger/30'}`}>
                                            {trade.type === 'BUY' ? 'BOX ENTRY' : 'BOX EXIT'}
                                        </span>
                                    </td>
                                    <td className={`p-3 font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>${trade.price.toFixed(2)}</td>
                                    <td className="p-3 text-gray-500">{trade.quantity.toFixed(0)}</td>
                                    <td className={`p-3 text-right pr-4 font-bold font-mono ${!trade.pnl ? 'text-gray-500' : trade.pnl > 0 ? 'text-alpha-success' : 'text-alpha-danger'}`}>
                                        {trade.pnl ? `${trade.pnl > 0 ? '+' : ''}${trade.pnl.toFixed(2)}` : '--'}
                                    </td>
                                </tr>
                            ))}
                            {currentTrades.length === 0 && (
                                <tr><td colSpan={5} className="p-4 text-center text-gray-500 italic">No lap data recorded.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer / Pagination */}
                <div className={`p-2 border-t flex items-center justify-between ${isDarkMode ? 'bg-black/20 border-white/5' : 'bg-black/5 border-black/5'}`}>
                    <button 
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                        className={`p-1 rounded disabled:opacity-30 transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-black/10 text-gray-600'}`}
                    >
                        <ChevronLeft size={16} />
                    </button>
                    <span className="text-[10px] text-gray-500 font-mono font-bold">
                        SECTOR {currentPage} / {totalPages || 1}
                    </span>
                    <button 
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                        className={`p-1 rounded disabled:opacity-30 transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-black/10 text-gray-600'}`}
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        )}
    </div>
  );
};

export default TradeLog;