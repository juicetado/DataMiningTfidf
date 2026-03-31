import { ArcGauge } from './ArcGauge';
import { StyleMetric } from './StyleMetric';
import { AlertTriangle, Download, MessageSquare, User, Plus } from 'lucide-react';
import type { AnalysisResult } from '../types';

interface ResultsPanelProps {
  result: AnalysisResult | null;
  isAnalyzing: boolean;
  error: string | null;
}

export function ResultsPanel({ result, isAnalyzing, error }: ResultsPanelProps) {
  const markers = result?.markers ?? [];
  const score = result?.score.value ?? 0;
  const baselineCount = result?.baseline.count ?? 0;

  return (
    <div className="h-full bg-gradient-to-br from-slate-50 to-slate-100 p-8 overflow-y-auto">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">Analysis Results</h2>
          <p className="text-slate-600">
            {isAnalyzing ? 'Running stylometric fingerprint analysis...' : 'Awaiting scan to generate results'}
          </p>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl px-6 py-4 text-sm">
            {error}
          </div>
        ) : null}

        {/* Main Score Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold text-slate-900 mb-1">Stylometric Deviation Score</h3>
            <p className="text-sm text-slate-500">
              {result?.score.description ?? 'Run an analysis to view stylometric deviations.'}
            </p>
          </div>
          <ArcGauge value={score} label={result?.score.label ?? 'AI Pattern Match'} />
          <div className="mt-6 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-center gap-2 text-sm text-slate-600">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span>
                {result
                  ? `${result.score.confidence} confidence - ${result.score.confidenceScore}% reliability`
                  : 'Awaiting analysis input'}
              </span>
            </div>
          </div>
        </div>

        {/* Stylometric Markers Breakdown */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Stylometric Markers Breakdown</h3>
          {markers.length === 0 ? (
            <p className="text-sm text-slate-500">Submit text to populate stylometric markers.</p>
          ) : (
            <div className="space-y-6">
              {markers.map((metric) => (
                <StyleMetric
                  key={metric.key}
                  label={metric.label}
                  description={metric.description}
                  value={metric.value}
                  color={metric.color}
                />
              ))}
            </div>
          )}
        </div>

        {/* Authorship Baseline Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Authorship Baseline</h3>
              <p className="text-sm text-slate-500">Compare against known human works</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-lg">
              <User className="w-4 h-4 text-slate-600" />
              <span className="text-sm font-semibold text-slate-700">{baselineCount}</span>
            </div>
          </div>
          
          <div className="bg-slate-50 rounded-lg p-6 text-center border-2 border-dashed border-slate-300">
            <p className="text-sm text-slate-600 mb-4">
              {baselineCount === 0 ? 'No baseline files uploaded yet' : 'Baseline library loaded'}
            </p>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg text-sm font-medium transition-colors">
              <Plus className="w-4 h-4" />
              Setup Authorship Baseline
            </button>
          </div>
        </div>

        {/* Overall Analysis */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl shadow-lg p-8 border border-slate-700 text-white">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            Overall Analysis
          </h3>
          <p className="text-slate-200 leading-relaxed">
            {result?.overallAnalysis ??
              'Provide text input to generate a stylometric summary of AI-likeness and writing patterns.'}
          </p>
        </div>

        {/* Action Links */}
        <div className="flex items-center justify-center gap-6 pt-4">
          <button className="flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-700 rounded-lg font-medium shadow border border-slate-200 transition-colors">
            <Download className="w-4 h-4" />
            Export Detailed Report (PDF)
          </button>
          <button className="flex items-center gap-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-700 rounded-lg font-medium shadow border border-slate-200 transition-colors">
            <MessageSquare className="w-4 h-4" />
            Provide Feedback
          </button>
        </div>
      </div>
    </div>
  );
}
