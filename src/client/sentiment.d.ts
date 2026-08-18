declare module 'sentiment' {
  type SentimentResult = {
    score: number;
    comparative: number;
    calculation: Array<Record<string, number>>;
    tokens: string[];
    words: string[];
    positive: string[];
    negative: string[];
  };

  type AnalyzeOptions = {
    extras?: Record<string, number>;
    language?: string;
  };

  class Sentiment {
    analyze(phrase: string, options?: AnalyzeOptions): SentimentResult;
  }

  export default Sentiment;
}
