
export enum NewsStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  REAL = 'REAL',
  FAKE = 'FAKE',
  ERROR = 'ERROR'
}

export interface AnalysisResult {
  status: NewsStatus;
  confidence: number;
  explanation: string;
}

export interface GeminiResponse {
  label: 'REAL' | 'FAKE';
  confidence: number;
  explanation: string;
}
