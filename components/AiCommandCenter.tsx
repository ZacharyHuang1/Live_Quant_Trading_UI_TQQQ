import React, { useState, useEffect } from 'react';
import { Bot, Sparkles, X, Settings, MessageSquare, FileText, Send, Save, Key, Cpu } from 'lucide-react';
import { AIServiceProvider, AlphaState, ChatMessage } from '../types';
import { generateAlphaReport, chatWithAlpha } from '../services/geminiService';

interface AiCommandCenterProps {
  isOpen: boolean;
  onClose: () => void;
  data: AlphaState;
  isDarkMode?: boolean;
}

const AiCommandCenter: React.FC<AiCommandCenterProps> = ({ isOpen, onClose, data, isDarkMode = true }) => {
  const [activeTab, setActiveTab] = useState<'report' | 'chat' | 'settings'>('report');
  const [provider, setProvider] = useState<AIServiceProvider>(AIServiceProvider.GEMINI);
  const [apiKeys, setApiKeys] = useState<Record<AIServiceProvider, string>>({
    [AIServiceProvider.GEMINI]: '',
    [AIServiceProvider.OPENAI]: '',
    [AIServiceProvider.ANTHROPIC]: ''
  });
  
  // Content States
  const [report, setReport] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatting, setIsChatting] = useState(false);

  // Load keys from storage on mount
  useEffect(() => {
    const savedKeys = localStorage.getItem('alpha_api_keys');
    if (savedKeys) {
        setApiKeys(JSON.parse(savedKeys));
    }
  }, []);

  const handleSaveKeys = () => {
    localStorage.setItem('alpha_api_keys', JSON.stringify(apiKeys));
    setActiveTab('report'); // Redirect to report after save
  };

  const handleGenerateReport = async () => {
    const key = apiKeys[provider];
    if (!key && provider !== 'GEMINI') {
        // Fallback or warning logic
    }

    setIsGenerating(true);
    setReport("");
    
    if (provider === AIServiceProvider.GEMINI) {
        const result = await generateAlphaReport(data, key);
        setReport(result);
    } else {
        setTimeout(() => {
             setReport(`[${provider} Integration Pending]\n\nPlease use Gemini for live analysis in this demo version, or verify your API key logic.`);
        }, 1000);
    }
    setIsGenerating(false);
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    
    const userMsg: ChatMessage = { role: 'user', text: chatInput, timestamp: Date.now() };
    setChatHistory(prev => [...prev, userMsg]);
    setChatInput("");
    setIsChatting(true);

    const key = apiKeys[provider];

    if (provider === AIServiceProvider.GEMINI) {
        try {
            const contextHistory = chatHistory.map(m => ({ role: m.role, text: m.text }));
            const responseText = await chatWithAlpha(contextHistory, userMsg.text, data, key);
            
            setChatHistory(prev => [...prev, { role: 'model', text: responseText || "Error", timestamp: Date.now() }]);
        } catch (e) {
            setChatHistory(prev => [...prev, { role: 'model', text: "Error: Check API Key or Connection.", timestamp: Date.now() }]);
        }
    } else {
         setTimeout(() => {
             setChatHistory(prev => [...prev, { role: 'model', text: `[${provider} Chat Mock] I received: "${userMsg.text}"`, timestamp: Date.now() }]);
        }, 800);
    }
    setIsChatting(false);
  };

  if (!isOpen) return null;

  // AI Command Center typically retains a darker "tech" look even in light mode, but let's adapt slightly
  const baseBg = isDarkMode ? 'bg-[#0f0f0f]' : 'bg-gray-100';
  const sidebarBg = isDarkMode ? 'bg-black/50' : 'bg-gray-200/50';
  const mainBg = isDarkMode ? 'bg-[#0a0a0a]' : 'bg-white';
  const textMain = isDarkMode ? 'text-white' : 'text-gray-900';
  const textMuted = isDarkMode ? 'text-gray-400' : 'text-gray-600';
  const borderCol = isDarkMode ? 'border-white/10' : 'border-black/10';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className={`${baseBg} border ${borderCol} w-full max-w-4xl h-[600px] rounded-2xl shadow-2xl flex overflow-hidden flex-col md:flex-row transition-colors`}>
        
        {/* Sidebar */}
        <div className={`w-full md:w-64 ${sidebarBg} border-r ${borderCol} flex flex-col`}>
            <div className={`p-6 border-b ${borderCol}`}>
                 <div className="flex items-center gap-2 text-alpha-accent mb-1">
                    <Cpu size={20} />
                    <span className="font-bold font-mono tracking-wider">ALPHA_AI</span>
                 </div>
                 <div className="text-[10px] text-gray-500 font-mono">QUANTITATIVE INTELLIGENCE</div>
            </div>
            
            <div className="flex-1 p-4 space-y-2">
                <button 
                    onClick={() => setActiveTab('report')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'report' ? 'bg-alpha-accent/10 text-alpha-accent border border-alpha-accent/20' : `${textMuted} hover:bg-black/5 dark:hover:bg-white/5`}`}
                >
                    <FileText size={18} /> Daily Brief
                </button>
                <button 
                    onClick={() => setActiveTab('chat')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'chat' ? 'bg-alpha-accent/10 text-alpha-accent border border-alpha-accent/20' : `${textMuted} hover:bg-black/5 dark:hover:bg-white/5`}`}
                >
                    <MessageSquare size={18} /> Live Chat
                </button>
                <button 
                    onClick={() => setActiveTab('settings')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${activeTab === 'settings' ? 'bg-alpha-accent/10 text-alpha-accent border border-alpha-accent/20' : `${textMuted} hover:bg-black/5 dark:hover:bg-white/5`}`}
                >
                    <Settings size={18} /> API Configuration
                </button>
            </div>

            <div className={`p-4 border-t ${borderCol}`}>
                 <div className="text-xs text-gray-500 font-mono text-center">v2.0.4 BUILD 8832</div>
            </div>
        </div>

        {/* Main Content */}
        <div className={`flex-1 flex flex-col ${mainBg}`}>
            {/* Header */}
            <div className={`h-16 border-b ${borderCol} flex items-center justify-between px-6`}>
                <h2 className={`text-lg font-bold ${textMain} flex items-center gap-2`}>
                    {activeTab === 'report' && 'Daily Strategy Report'}
                    {activeTab === 'chat' && 'Tactical Chat Assistant'}
                    {activeTab === 'settings' && 'System Configuration'}
                </h2>
                <div className="flex items-center gap-4">
                     {activeTab !== 'settings' && (
                        <select 
                            value={provider} 
                            onChange={(e) => setProvider(e.target.value as AIServiceProvider)}
                            className={`bg-transparent border ${borderCol} text-xs ${textMuted} rounded px-2 py-1 outline-none focus:border-alpha-accent`}
                        >
                            <option value="GEMINI">Gemini 1.5/2.0</option>
                            <option value="OPENAI">GPT-4o</option>
                            <option value="ANTHROPIC">Claude 3.5</option>
                        </select>
                     )}
                     <button onClick={onClose} className={`${textMuted} hover:${textMain}`}><X size={20} /></button>
                </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-hidden relative">
                
                {/* REPORT TAB */}
                {activeTab === 'report' && (
                    <div className="h-full flex flex-col p-6 overflow-y-auto">
                        {!report && !isGenerating && (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-4">
                                <Bot size={48} className="opacity-20" />
                                <p className="text-sm font-mono text-center max-w-xs">Generate a comprehensive analysis of current TQQQ market structure and factors.</p>
                                <button onClick={handleGenerateReport} className="px-6 py-2 bg-alpha-accent text-white rounded font-bold hover:bg-violet-500 transition-colors shadow-lg shadow-violet-500/20">
                                    GENERATE ANALYSIS
                                </button>
                            </div>
                        )}
                        {isGenerating && (
                            <div className="flex-1 flex flex-col items-center justify-center text-alpha-accent gap-4 animate-pulse">
                                <Sparkles size={48} className="animate-spin" />
                                <span className="font-mono text-sm">PROCESSING MARKET DATA...</span>
                            </div>
                        )}
                        {report && (
                            <div className={`prose ${isDarkMode ? 'prose-invert' : ''} prose-sm max-w-none font-mono ${textMain}`}>
                                <div className="whitespace-pre-wrap">{report}</div>
                                <button onClick={handleGenerateReport} className="mt-8 text-xs text-alpha-accent hover:underline flex items-center gap-1">
                                    <Sparkles size={12} /> Regenerate
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* CHAT TAB */}
                {activeTab === 'chat' && (
                    <div className="h-full flex flex-col">
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                             {chatHistory.length === 0 && (
                                <div className="text-center text-gray-500 mt-20 text-sm font-mono">
                                    System Ready. Ask about VIX, Factors, or Strategy.
                                </div>
                             )}
                             {chatHistory.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] rounded-xl p-3 text-sm ${
                                        msg.role === 'user' 
                                            ? 'bg-alpha-accent/20 text-alpha-accent border border-alpha-accent/30' 
                                            : `${isDarkMode ? 'bg-white/5 text-gray-300' : 'bg-black/5 text-gray-700'} border ${borderCol}`
                                    }`}>
                                        {msg.text}
                                    </div>
                                </div>
                             ))}
                             {isChatting && (
                                <div className="flex justify-start">
                                    <div className={`${isDarkMode ? 'bg-white/5' : 'bg-black/5'} rounded-xl p-3 flex gap-1`}>
                                        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                                        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-75"></span>
                                        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce delay-150"></span>
                                    </div>
                                </div>
                             )}
                        </div>
                        <div className={`p-4 border-t ${borderCol} flex gap-2`}>
                            <input 
                                type="text" 
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Ask Project Alpha..."
                                className={`flex-1 bg-transparent border ${borderCol} rounded-lg px-4 py-2 text-sm ${textMain} focus:border-alpha-accent outline-none`}
                            />
                            <button onClick={handleSendMessage} disabled={isChatting} className="p-2 bg-alpha-accent text-white rounded-lg hover:bg-violet-500">
                                <Send size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* SETTINGS TAB */}
                {activeTab === 'settings' && (
                    <div className="p-8 max-w-2xl mx-auto">
                        <div className="mb-6">
                            <h3 className={`${textMain} font-bold mb-2 flex items-center gap-2`}><Key size={18} className="text-alpha-accent" /> API Keys</h3>
                            <p className="text-xs text-gray-500">Keys are stored locally in your browser. Project Alpha does not send them to any server other than the respective AI providers.</p>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-1">GOOGLE GEMINI API KEY</label>
                                <input 
                                    type="password" 
                                    value={apiKeys[AIServiceProvider.GEMINI]}
                                    onChange={(e) => setApiKeys({...apiKeys, [AIServiceProvider.GEMINI]: e.target.value})}
                                    placeholder="sk-..."
                                    className={`w-full bg-transparent border ${borderCol} rounded px-3 py-2 text-sm ${textMain} focus:border-alpha-accent outline-none`}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-1">OPENAI API KEY</label>
                                <input 
                                    type="password" 
                                    value={apiKeys[AIServiceProvider.OPENAI]}
                                    onChange={(e) => setApiKeys({...apiKeys, [AIServiceProvider.OPENAI]: e.target.value})}
                                    placeholder="sk-..."
                                    className={`w-full bg-transparent border ${borderCol} rounded px-3 py-2 text-sm ${textMain} focus:border-alpha-accent outline-none`}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-mono text-gray-500 mb-1">ANTHROPIC API KEY</label>
                                <input 
                                    type="password" 
                                    value={apiKeys[AIServiceProvider.ANTHROPIC]}
                                    onChange={(e) => setApiKeys({...apiKeys, [AIServiceProvider.ANTHROPIC]: e.target.value})}
                                    placeholder="sk-..."
                                    className={`w-full bg-transparent border ${borderCol} rounded px-3 py-2 text-sm ${textMain} focus:border-alpha-accent outline-none`}
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end">
                            <button onClick={handleSaveKeys} className={`px-6 py-2 ${isDarkMode ? 'bg-white text-black' : 'bg-black text-white'} font-bold rounded hover:opacity-90 transition-opacity flex items-center gap-2`}>
                                <Save size={16} /> SAVE CONFIGURATION
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AiCommandCenter;