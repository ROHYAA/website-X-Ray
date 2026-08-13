export interface Finding {
  id: string;
  category: 'security' | 'performance' | 'seo' | 'accessibility' | 'privacy' | 'technology' | 'network';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  why?: string;
  evidence?: string;
  recommendation: string;
  confidence?: 'High' | 'Medium' | 'Low';
}

export interface AnalysisMeta {
  url: string;
  title: string;
  timestamp: number;
}

export interface TechnologyDetection {
  score: number | null;
  frontend: string[];
  backend: string[];
  css: string[];
  analytics: string[];
  cdn: string[];
  evidence: string[];
}

export interface PerformanceAnalysis {
  score: number | null;
  metrics: Record<string, string | number | null>;
  issues: string[];
  findings: Finding[];
}

export interface SecurityAnalysis {
  score: number | null;
  issues: string[];
  findings: Finding[];
}

export interface SeoAnalysis {
  score: number | null;
  issues: string[];
  findings: Finding[];
}

export interface AccessibilityAnalysis {
  score: number | null;
  issues: string[];
  findings: Finding[];
}

export interface NetworkAnalysis {
  requests: Array<{ url: string; type: string; status?: number; size?: number; redactedUrl?: string }>;
  summary: Record<string, number>;
}

export interface PrivacyAnalysis {
  score: number | null;
  issues: string[];
}

export interface OverallAnalysis {
  score: number | null;
  issues: string[];
  categories: {
    security: number | null;
    performance: number | null;
    seo: number | null;
    accessibility: number | null;
    technology: number | null;
  };
}

export interface AnalysisResult {
  meta: AnalysisMeta;
  technology: TechnologyDetection;
  performance: PerformanceAnalysis;
  security: SecurityAnalysis;
  seo: SeoAnalysis;
  accessibility: AccessibilityAnalysis;
  network: NetworkAnalysis;
  privacy: PrivacyAnalysis;
  overall?: OverallAnalysis;
  findings: Finding[];
}
