export interface AIToolDetectResult {
  tool: string | null;
}

export interface AIAPIPlan {
  useAccident?: boolean;
  useDiabetes?: boolean;
  useMental?: boolean;
  useWeather?: boolean;
  useThaijo?: boolean;
  accidentMessage?: string;
  diabetesMessage?: string;
  mentalMessage?: string;
  weatherMessage?: string;
  thaijoMessage?: string;
}

export interface AIFileSelectResult {
  selectedFiles: string[];
}

export interface IAIService {
  detectTool(text: string): Promise<string | null>;
  planAPICalls(text: string): Promise<AIAPIPlan>;
  selectRelevantFiles(text: string, fileMetadata: unknown[]): Promise<string[]>;
  generateSQL(schema: string, question: string, tableName?: string): Promise<string>;
  extractAPA(textContent: string, fileName: string): Promise<unknown>;
  summarize(prompt: string, context: string): Promise<string>;
}
