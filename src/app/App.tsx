import { useState } from 'react';
import { Navigation } from './components/Navigation';
import { UploadPanel } from './components/UploadPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { analyzeFile, analyzeText } from './api';
import type { AnalysisResult } from './types';

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (payload: { text: string; file: File | null }) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const data = payload.file
        ? await analyzeFile(payload.file)
        : await analyzeText(payload.text);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      <Navigation />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Upload */}
        <div className="w-1/2 border-r border-slate-300">
          <UploadPanel onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} error={error} />
        </div>
        
        {/* Right Panel - Results */}
        <div className="w-1/2">
          <ResultsPanel result={result} isAnalyzing={isAnalyzing} error={error} />
        </div>
      </div>
    </div>
  );
}
