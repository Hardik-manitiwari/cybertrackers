const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const REPORT_STATUSES = ['received', 'assigned', 'in_progress', 'resolved'] as const;
export type DatasetReportStatus = typeof REPORT_STATUSES[number];

export interface DatasetReport {
  id: string;
  sourceId: string | null;
  source: string;
  author: string | null;
  text: string;
  createdAt: string | null;
  location: string | null;
  department: string | null;
  mediaUrl: string | null;
  category: string;
  categoryLabel: string;
  matchedTerms: string[];
  requestedAction: string | null;
  classificationConfidence: number;
  reviewStatus: 'pending' | 'suggested' | 'reviewed';
  analysisMethod: string;
  sentiment: 'negative' | 'mixed' | 'positive';
  sentimentMethod: 'gemini' | 'keyword_heuristic';
  sentimentReason: string | null;
  sentimentScore: number | null;
  severityScore: number | null;
  urgencyScore: number | null;
  priorityScore: number | null;
  duplicateGroup: string | null;
  duplicateReason: string | null;
  mediaAnalysis: {
    description: string;
    supportsCivicIssue: boolean;
    observations: string[];
  } | null;
  mediaAnalyzedAt: string | null;
  status: DatasetReportStatus;
  importedAt: string;
  updatedAt: string;
}

export interface DatasetCategory {
  key: string;
  label: string;
  searchTermsAvailable: string;
}

export interface SearchTermGroup {
  key: string;
  label: string;
  terms: string[];
}

export interface ReportAnalysis {
  category: string;
  categoryLabel: string;
  matchedTerms: string[];
  requestedAction: string | null;
  department: string | null;
  location: string | null;
  confidence: number;
  reviewStatus: 'pending' | 'suggested';
  method: string;
}

export interface DatasetReportPage {
  items: DatasetReport[];
  total: number;
  limit: number;
  offset: number;
}

export interface AnalyticsSummary {
  totalReports: number;
  analyzedReports: number;
  sentiment: Record<string, number>;
  trends: Array<{
    category: string;
    label: string;
    last7Days: number;
    previous7Days: number;
    changePercent: number;
    anomaly: boolean;
  }>;
  duplicateGroups: Array<{
    id: string;
    count: number;
    reason: string;
    reports: Array<{ id: string; text: string }>;
  }>;
  highestPriority: Array<{
    id: string;
    text: string;
    category: string;
    priorityScore: number;
    severity: number;
    urgency: number;
  }>;
  method: string;
  limitations: string[];
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers: {
      ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.detail || `API request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export function analyzeImportedReports(
  limit = 50,
  offset = 0,
  filters: { q?: string; category?: string; status?: string; reviewStatus?: string } = {},
): Promise<{ analyzed: number; duplicateGroups: number; offset: number; total: number; model: string }> {
  const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  if (filters.status) params.set('status', filters.status);
  if (filters.reviewStatus) params.set('review_status', filters.reviewStatus);
  return request(`/analytics/analyze?${params}`, { method: 'POST' });
}

export function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  return request('/analytics/summary');
}

export function analyzeReportMedia(reportId: string, file: File): Promise<DatasetReport> {
  const body = new FormData();
  body.append('media', file);
  return request(`/reports/${encodeURIComponent(reportId)}/media-analysis`, {
    method: 'POST',
    body,
  });
}

export function createDatasetReport(input: {
  text: string;
  source: string;
  source_id?: string;
  created_at?: string;
  location?: string;
  department?: string;
}): Promise<{ created: boolean; item: DatasetReport }> {
  return request('/reports', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getCategories(): Promise<DatasetCategory[]> {
  return request('/categories');
}

export function getSearchTerms(): Promise<SearchTermGroup[]> {
  return request('/search-terms');
}

export function analyzeReport(input: {
  text: string;
  location?: string;
  department?: string;
}): Promise<ReportAnalysis> {
  return request('/analyze', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function getDatasetReports(filters: {
  q?: string;
  category?: string;
  status?: string;
  reviewStatus?: string;
}): Promise<DatasetReportPage> {
  const params = new URLSearchParams({ limit: '100' });
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  if (filters.status) params.set('status', filters.status);
  if (filters.reviewStatus) params.set('review_status', filters.reviewStatus);
  return request(`/reports?${params}`);
}

export function updateDatasetReportStatus(
  reportId: string,
  status: DatasetReportStatus,
): Promise<DatasetReport> {
  return request(`/reports/${encodeURIComponent(reportId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function reviewDatasetClassification(
  reportId: string,
  review: {
    category: string;
    requested_action: string | null;
    department: string | null;
    location: string | null;
  },
): Promise<DatasetReport> {
  return request(`/reports/${encodeURIComponent(reportId)}/classification`, {
    method: 'PATCH',
    body: JSON.stringify(review),
  });
}
