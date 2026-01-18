
import React, { useState } from 'react';
import { Newspaper, Search, CheckCircle, AlertTriangle, Loader2, Github, Info } from 'lucide-react';
import { NewsStatus, AnalysisResult } from './types';
import { analyzeNewsContent } from './geminiService';

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleCheck = async () => {
    if (!inputText.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    try {
      const analysis = await analyzeNewsContent(inputText);
      setResult({
        status: analysis.label === 'REAL' ? NewsStatus.REAL : NewsStatus.FAKE,
        confidence: analysis.confidence,
        explanation: analysis.explanation
      });
    } catch (error) {
      console.error(error);
      setResult({
        status: NewsStatus.ERROR,
        confidence: 0,
        explanation: "Something went wrong during the analysis. Please try again."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e1117] text-[#fafafa] flex flex-col items-center py-12 px-4">
      {/* Header Section */}
      <div className="w-full max-w-3xl mb-12">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-[#262730] p-3 rounded-lg border border-[#31333f]">
            <Newspaper className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-white">TruthScan</h1>
        </div>

        <div className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">AI Fake News Detection System</h2>
          <p className="text-lg text-[#a3a8b4] font-light leading-relaxed">
            Enter a news headline or article to check whether it is <span className="font-bold text-white">Fake</span> or <span className="font-bold text-white">Real</span> using an AI-based text classification model.
          </p>
        </div>
      </div>

      {/* Input Section */}
      <div className="w-full max-w-3xl space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#fafafa] font-medium text-lg">
            <span>📝</span>
            <span>Enter News Text</span>
          </div>
          <textarea
            className="w-full h-56 bg-[#262730] border border-[#31333f] rounded-lg p-4 text-white placeholder-[#7d7f8a] focus:outline-none focus:ring-2 focus:ring-[#ff4b4b] focus:border-transparent transition-all resize-none text-lg"
            placeholder="e.g., Narendra Modi is the Prime Minister of India"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        </div>

        <button
          onClick={handleCheck}
          disabled={isAnalyzing || !inputText.trim()}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg border border-[#31333f] transition-all duration-200 group
            ${isAnalyzing || !inputText.trim() 
              ? 'bg-[#262730] opacity-50 cursor-not-allowed' 
              : 'bg-[#262730] hover:bg-[#31333f] hover:border-[#ff4b4b] active:scale-95'}`}
        >
          {isAnalyzing ? (
            <Loader2 className="w-5 h-5 animate-spin text-[#ff4b4b]" />
          ) : (
            <Search className="w-5 h-5 text-white group-hover:text-[#ff4b4b]" />
          )}
          <span className="font-medium text-lg">Check Authenticity</span>
        </button>

        {/* Results Section */}
        {result && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {result.status === NewsStatus.REAL && (
              <div className="bg-[#102d1f] border border-[#1e5137] rounded-lg p-5 flex flex-col gap-3">
                <div className="flex items-center gap-3 text-[#50c878]">
                  <CheckCircle className="w-6 h-6" />
                  <span className="text-xl font-bold italic">Real News</span>
                </div>
                <div className="text-[#a8d9b5] text-base leading-relaxed flex gap-2 items-start">
                  <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{result.explanation} (Confidence: {(result.confidence * 100).toFixed(1)}%)</span>
                </div>
              </div>
            )}

            {result.status === NewsStatus.FAKE && (
              <div className="bg-[#3d1a1a] border border-[#5d2b2b] rounded-lg p-5 flex flex-col gap-3">
                <div className="flex items-center gap-3 text-[#ff4b4b]">
                  <AlertTriangle className="w-6 h-6" />
                  <span className="text-xl font-bold italic">Fake News</span>
                </div>
                <div className="text-[#f8d7da] text-base leading-relaxed flex gap-2 items-start">
                  <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{result.explanation} (Confidence: {(result.confidence * 100).toFixed(1)}%)</span>
                </div>
              </div>
            )}

            {result.status === NewsStatus.ERROR && (
              <div className="bg-[#262730] border border-red-500/50 rounded-lg p-5 flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <span className="text-lg text-red-200">{result.explanation}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info (Mimicking Streamlit's style) */}
      <div className="mt-20 flex gap-6 text-[#7d7f8a] text-sm items-center">
        <a href="#" className="flex items-center gap-1 hover:text-white transition-colors">
          <Github className="w-4 h-4" />
          <span>GitHub</span>
        </a>
        <span>•</span>
        <span>Powered by Gemini AI (Simulated BERT)</span>
        <span>•</span>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <span>System Online</span>
        </div>
      </div>
    </div>
  );
};

export default App;
