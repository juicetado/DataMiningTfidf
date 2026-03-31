export interface AnalysisMarker {
  key: string;
  label: string;
  description: string;
  value: number;
  color: string;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  input: {
    characters: number;
    words: number;
    sentences: number;
  };
  score: {
    value: number;
    label: string;
    confidence: string;
    confidenceScore: number;
    description: string;
  };
  markers: AnalysisMarker[];
  baseline: {
    count: number;
  };
  overallAnalysis: string;
}
