export interface WeatherData {
  temp: number;
  humidity: number;
  rainProbability: number;
  condition: string;
  date: string;
}

export interface AnalysisResult {
  plantingScore: number; // 0 to 100
  recommendation: string;
  details: string;
  risks: string[];
  suggestedDate: string;
}
