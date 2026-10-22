export type Language = 'en' | 'hi';

export type AppMode = 'demo' | 'explore';

export type IssueStatus = 'received' | 'assigned' | 'in_progress' | 'resolved';

export type EscalationLevel = 'L1' | 'L2' | 'L3';

export type SlaStatus = 'overdue' | 'due_soon' | 'on_track' | 'resolved';

export type Sentiment = 'negative' | 'mixed' | 'positive';

export interface CitizenPost {
  id: string;
  author: string;
  handle?: string;
  source: 'Twitter' | 'WhatsApp' | 'BPGRA Portal' | 'Facebook' | 'Walk-in';
  timestamp: string;
  text: string;
  photoUrl?: string;
  tags?: string[];
  sentiment: Sentiment;
}

export interface OfficialReply {
  id: string;
  author: string;
  role: string;
  department: string;
  timestamp: string;
  text: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  officer: string;
  action: string;
  detail: string;
}

export interface PriorityBreakdown {
  publicSafetyRisk: number; // 0-100
  sentimentSeverity: number; // 0-100
  repeatReports: number; // 0-100
  facilityProximity: number; // 0-100 (Hospitals, schools, major junctions)
  viralVelocity: number; // 0-100 (Social media growth rate)
}

export interface Issue {
  id: string;
  refNumber: string; // e.g. REF-2026-04172 or PAT-2025-08129
  title: string;
  titleHindi?: string;
  department: string;
  departmentKey: 'pwd' | 'phed' | 'swm' | 'electricity' | 'enforcement';
  ward: string; // e.g. "Ward 12"
  wardNumber: number;
  locality: string;
  category: string;
  categoryKey: 'roads' | 'water' | 'sanitation' | 'streetlights' | 'encroachment';
  priorityScore: number; // 0-100
  priorityLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  priorityBreakdown: PriorityBreakdown;
  status: IssueStatus;
  slaDeadline: string;
  slaStatus: SlaStatus;
  slaOverdueHours?: number;
  slaDueHours?: number;
  escalation: EscalationLevel;
  assignedOfficer?: {
    name: string;
    designation: string;
    phone: string;
  };
  citizenPostsCount: number;
  repliesCount: number;
  photosCount: number;
  duplicatesMerged: number;
  isRecurring?: boolean;
  recurringCount?: number;
  lat: number;
  lng: number;
  sentiment: Sentiment;
  posts: CitizenPost[];
  replies: OfficialReply[];
  activityTimeline: ActivityLog[];
  createdAt: string;
  updatedAt: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  issueId: string;
  issueRef: string;
  issueTitle: string;
  actionType: 'Status Update' | 'Officer Assigned' | 'Directive Issued' | 'Letter Drafted' | 'SLA Escalation' | 'Inspection Scheduled';
  detail: string;
  officer: string;
  department: string;
}

export interface DepartmentStats {
  id: string;
  key: string;
  name: string;
  hindiName: string;
  totalIssues: number;
  open: number;
  overdue: number;
  resolved: number;
  slaMetPercent: number;
  avgResolutionDays: number;
  assignedOfficersCount: number;
  color: string;
}

export interface WardStats {
  wardNumber: number;
  wardName: string;
  zone: string;
  reportVolume: number;
  sentiment: Sentiment;
  sentimentScore: number; // -1 to 1
  openIssues: number;
  overdueIssues: number;
  topCategory: string;
  lat: number;
  lng: number;
}
