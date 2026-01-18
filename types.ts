
export enum NewsStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  REAL = 'REAL',
  FAKE = 'FAKE',
  ERROR = 'ERROR'
}

export interface AnalysisResult {
  id: string;
  text: string;
  status: NewsStatus;
  confidence: number;
  explanation: string;
  timestamp: number;
}

export interface GeminiResponse {
  label: 'REAL' | 'FAKE';
  confidence: number;
  explanation: string;
}
