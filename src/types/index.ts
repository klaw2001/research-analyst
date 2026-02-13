// Core data types for the research analyst system

export interface ScrapedData {
  source: string;
  items: ScrapedItem[];
  timestamp: Date;
}

export interface ScrapedItem {
  title: string;
  description?: string;
  url?: string;
  score?: number;
  comments?: number;
  category?: string;
  tags?: string[];
  author?: string;
  createdAt?: Date;
}

export interface SaaSIdea {
  title: string;
  problem: string;
  solution: string;
  target: string;
  technicalApproach: string;
  timing: string;
}

export interface ResearchReport {
  ideas: SaaSIdea[];
  sourcesAnalyzed: string[];
  generatedAt: Date;
}

export interface ScraperResult {
  source: string;
  data: ScrapedItem[];
  error?: string;
}

export interface ClaudeAnalysisInput {
  scrapedData: ScrapedData[];
  prompt: string;
}

export interface ClaudeAnalysisOutput {
  ideas: SaaSIdea[];
  reasoning?: string;
}
