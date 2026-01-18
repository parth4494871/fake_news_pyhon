
import React, { useState, useEffect, useMemo } from 'react';
import { Newspaper, Search, CheckCircle, AlertTriangle, Loader2, Github, Info, Trash2, Copy, History, X, Check } from 'lucide-react';
import { NewsStatus, AnalysisResult } from './types';
import { analyzeNewsContent } from './geminiService';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [copied, setCopied] = useState(false);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem('truthscan_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history when it changes
  useEffect(() => {
    localStorage.setItem('truthscan_history', JSON.stringify(history.slice(0, 10)));
  }, [history]);

  const handleCheck = async () => {
    if (!inputText.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const analysis = await analyzeNewsContent(inputText);
      const newResult: AnalysisResult = {
        id: crypto.randomUUID(),
        text: inputText.trim(),
        status: analysis.label === 'REAL' ? NewsStatus.REAL : NewsStatus.FAKE,
        confidence: analysis.confidence,
        explanation: analysis.explanation,
        timestamp: Date.now()
      };
      
      setResult(newResult);
      setHistory(prev => [newResult, ...prev].slice(0, 10));
    } catch (error) {
      console.error(error);
      setResult({
        id: 'error',
        text: inputText,
        status: NewsStatus.ERROR,
        confidence: 0,
        explanation: "Analysis failed. Ensure your connection is stable and try again.",
        timestamp: Date.now()
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const shareText = `TruthScan Analysis:\nStatus: ${result.status}\nConfidence: ${(result.confidence * 100).toFixed(1)}%\nExplanation: ${result.explanation}`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearHistory = () => {
    if (confirm("Clear all history?")) {
      setHistory([]);
      localStorage.removeItem('truthscan_history');
    }
  };

  return (
    <div className="min-h-screen bg-[#0e1117] text-[#fafafa] flex flex-col items-center py-8 md:py-16 px-4">
      {/* Header Section */}
      <div className="w-full max-w-3xl mb-10 text-center md:text-left">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
          <div className="bg-[#262730] p-3 rounded-xl border border-[#31333f] shadow-lg">
            <Newspaper className="w-10 h-10 text-[#ff4b4b]" />
          </div>
          <div>
            <h1 className="text-5xl font-extrabold tracking-tight text-white mb-1">TruthScan</h1>
            <p className="text-[#ff4b4b] font-medium tracking-widest text-sm uppercase">AI Verifier Pro</p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-100">Expose Misinformation Instantly</h2>
          <p className="text-lg text-[#a3a8b4] font-light leading-relaxed">
            Harness the power of Gemini 3 Pro to distinguish facts from fiction. Paste headlines or articles below.
          </p>
        </div>
      </div>

      {/* Main Input area */}
      <div className="w-full max-w-3xl space-y-6">
        <div className="relative group">
          <div className="absolute top-4 left-4 text-gray-500">
            <Search className="w-5 h-5" />
          </div>
          <textarea
            className="w-full h-48 bg-[#1a1c23] border-2 border-[#31333f] rounded-xl pl-12 pr-4 pt-4 pb-4 text-white placeholder-[#555867] focus:outline-none focus:ring-2 focus:ring-[#ff4b4b] focus:border-transparent transition-all resize-none text-lg shadow-inner"
            placeholder="Paste a news story, social media post, or headline..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
          {inputText && (
            <button 
              onClick={() => setInputText('')}
              className="absolute bottom-4 right-4 p-2 bg-[#262730] hover:bg-[#31333f] rounded-full text-gray-400 hover:text-white transition-colors"
              title="Clear text"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={handleCheck}
            disabled={isAnalyzing || !inputText.trim()}
            className={`flex-1 min-w-[200px] flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-lg transition-all transform active:scale-[0.98] shadow-lg
              ${isAnalyzing || !inputText.trim() 
                ? 'bg-[#262730] text-gray-500 cursor-not-allowed border border-[#31333f]' 
                : 'bg-[#ff4b4b] hover:bg-[#ff3333] text-white'}`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing Patterns...</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                <span>Verify Credibility</span>
              </>
            )}
          </button>
        </div>

        {/* Results Card */}
        {result && (
          <div className="mt-8 animate-in zoom-in-95 duration-300">
            <div className={`p-6 rounded-2xl border-2 shadow-2xl ${
              result.status === NewsStatus.REAL ? 'bg-[#0a2016] border-[#1e5137]' : 
              result.status === NewsStatus.FAKE ? 'bg-[#2a0e0e] border-[#5d2b2b]' : 
              'bg-[#1a1c23] border-red-500/50'
            }`}>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <div className="flex items-center gap-3">
                  {result.status === NewsStatus.REAL ? (
                    <div className="p-2 bg-[#1e5137] rounded-lg">
                      <CheckCircle className="w-8 h-8 text-[#50c878]" />
                    </div>
                  ) : result.status === NewsStatus.FAKE ? (
                    <div className="p-2 bg-[#5d2b2b] rounded-lg">
                      <AlertTriangle className="w-8 h-8 text-[#ff4b4b]" />
                    </div>
                  ) : null}
                  <div>
                    <h3 className={`text-2xl font-black italic uppercase tracking-wider ${
                      result.status === NewsStatus.REAL ? 'text-[#50c878]' : 
                      result.status === NewsStatus.FAKE ? 'text-[#ff4b4b]' : 'text-gray-400'
                    }`}>
                      {result.status === NewsStatus.REAL ? 'Verified Genuine' : 
                       result.status === NewsStatus.FAKE ? 'Flagged Misleading' : 'Error Occurred'}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono">ID: {result.id.slice(0,8)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-2xl font-bold">{(result.confidence * 100).toFixed(0)}%</div>
                    <div className="text-[10px] uppercase text-gray-500 font-bold">Confidence</div>
                  </div>
                  {result.status !== NewsStatus.ERROR && (
                    <button 
                      onClick={handleCopy}
                      className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10"
                      title="Copy result"
                    >
                      {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-gray-400" />}
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-black/20 p-4 rounded-xl space-y-3">
                <div className="flex gap-3 text-gray-200 leading-relaxed">
                  <Info className="w-5 h-5 flex-shrink-0 text-blue-400 mt-1" />
                  <p className="text-base">{result.explanation}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* History Section */}
        {history.length > 0 && (
          <div className="mt-16 w-full animate-in fade-in duration-1000">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-2 text-gray-400 font-semibold text-sm uppercase tracking-widest">
                <History className="w-4 h-4" />
                <span>Recent Verifications</span>
              </div>
              <button 
                onClick={clearHistory}
                className="text-xs text-gray-600 hover:text-[#ff4b4b] flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {history.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-[#1a1c23] border border-[#31333f] p-4 rounded-xl flex items-center justify-between hover:border-gray-600 transition-all group cursor-pointer"
                  onClick={() => {
                    setInputText(item.text);
                    setResult(item);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <div className="flex items-center gap-4 truncate">
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      item.status === NewsStatus.REAL ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    <p className="text-sm text-gray-400 truncate max-w-[200px] md:max-w-md italic">
                      "{item.text}"
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono text-gray-600">
                    <span>{(item.confidence * 100).toFixed(0)}%</span>
                    <span className="hidden md:inline">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <footer className="mt-auto pt-20 pb-8 flex flex-col items-center gap-6 text-[#7d7f8a] text-xs">
        <div className="flex gap-6 items-center flex-wrap justify-center">
          <a href="#" className="flex items-center gap-1 hover:text-white transition-colors">
            <Github className="w-4 h-4" />
            <span>Source</span>
          </a>
          <span>•</span>
          <span>Powered by Gemini 3 Flash</span>
          <span>•</span>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span>Real-time Classification</span>
          </div>
        </div>
        <p className="text-center opacity-50 px-4">
          TruthScan is an AI tool for informational purposes. Always cross-reference with official news sources.
        </p>
      </footer>
    </div>
  );
};

export default App;
