
export interface SummaryPoint {
  title: string;
  description: string;
}

export interface AIResponse {
  mainAnswer: string;
  summaryPoints: SummaryPoint[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  summaryPoints?: SummaryPoint[];
  ageAtTime?: number;
}
