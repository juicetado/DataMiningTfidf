import { useRef, useState } from 'react';
import { Upload, FileText, Sparkles } from 'lucide-react';

interface UploadPanelProps {
  onAnalyze: (payload: { text: string; file: File | null }) => void;
  isAnalyzing: boolean;
  error: string | null;
}

export function UploadPanel({ onAnalyze, isAnalyzing, error }: UploadPanelProps) {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isTextReady = text.trim().length >= 40;
  const isReady = isTextReady || !!file;
  const helperText = isTextReady
    ? 'Text ready for analysis.'
    : file
      ? 'File ready for analysis.'
      : 'Add text or upload a PDF to enable analysis.';

  return (
    <div className="h-full bg-white p-8 overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">Document Upload</h2>
          <p className="text-slate-600">Upload or paste your document for stylometric analysis</p>
        </div>

        {/* Drop Zone */}
        <button
          className="border-3 border-dashed border-slate-300 rounded-xl p-12 bg-slate-50 hover:bg-slate-100 hover:border-teal-400 transition-all cursor-pointer w-full text-left"
          type="button"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
              <Upload className="w-8 h-8 text-teal-600" />
            </div>
            <div className="text-center">
              <p className="text-lg font-medium text-slate-900 mb-1">
                Drag and Drop your PDF or paste text here
              </p>
              <p className="text-sm text-slate-500">(up to 200 pages)</p>
            </div>
            <p className="text-xs text-slate-400">PDF, DOC, DOCX, TXT supported</p>
          </div>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          className="hidden"
          onChange={(event) => {
            const selected = event.target.files?.[0] ?? null;
            setFile(selected);
          }}
        />
        {file ? (
          <div className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
            Selected file: <span className="font-semibold">{file.name}</span>
          </div>
        ) : null}

        {/* Text Area */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Or paste your text directly
          </label>
          <textarea
            className="w-full h-48 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
            placeholder="Paste your document text here for analysis..."
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </div>

        {/* Upload Options */}
        <div className="flex gap-3">
          <button
            className="flex-1 py-3 px-4 bg-white border-2 border-slate-300 rounded-lg hover:border-teal-400 hover:bg-teal-50 transition-all flex items-center justify-center gap-2 font-medium text-slate-700"
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            <FileText className="w-5 h-5" />
            Upload PDF
          </button>
          <div className="flex-1 py-3 px-4 bg-white border-2 border-slate-300 rounded-lg flex items-center justify-center gap-2 font-medium text-slate-500">
            <FileText className="w-5 h-5" />
            Use Pasted Text
          </div>
        </div>

        {/* Scan Button */}
        <button
          className="w-full py-4 px-6 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white rounded-lg font-semibold text-lg flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          onClick={() => onAnalyze({ text, file })}
          disabled={!isReady || isAnalyzing}
        >
          <Sparkles className="w-6 h-6" />
          {isAnalyzing ? 'Scanning...' : 'Scan with Stylometry'}
        </button>

        <p className="text-xs text-slate-500">{helperText}</p>

        {error ? (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {error}
          </div>
        ) : null}

        {/* Info Section */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 space-y-3">
          <h3 className="font-semibold text-slate-900 text-sm">How Stylometry Works</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <span className="text-teal-500 mt-0.5">*</span>
              <span>Analyzes sentence structure and length patterns</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-500 mt-0.5">*</span>
              <span>Measures punctuation signature and usage frequency</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-500 mt-0.5">*</span>
              <span>Evaluates vocabulary richness and word choice patterns</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-500 mt-0.5">*</span>
              <span>Compares against known AI and human writing fingerprints</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
