
export interface AuditMetadata {
  checkInNumber: string;
  salesforceLink: string;
  auditDate: string;
  auditorName: string;
  amName: string;
  attendees: 'Client' | 'Client and VA' | 'VA';
  communicationChannel: string;
}

export interface UserInput {
  transcript: string;
  participants: string;
  meetingContext: string;
  audioFeatures: string;
  auditMetadata: AuditMetadata;
  evidenceFile?: {
    mimeType: string;
    data: string; // Base64 encoded string
  };
}

export interface Overall {
  quality_score: number;
  sentiment_score: number;
  sentiment: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive';
  summary_bullets: string[];
  coach_notes: string;
  overall_status: 'Passed' | 'Passed with Opportunities' | 'Failed';
  overall_remarks_text?: string;
  risk_profile: 'Low' | 'Medium' | 'High';
}

export interface RiskFlag {
  type: string;
  category: 'VA-Related' | 'Client-Related' | 'Operational/Business' | 'Agency Alignment';
  severity: 1 | 2 | 3;
  at_sec: number;
  rationale: string;
  confidence: number;
  am_detected: 'Yes' | 'No' | 'Partial';
  am_response_evaluation: string;
}

export interface Email {
  subject: string;
  body_html: string;
  alt_variants: string[];
}

export interface EvaluationCriterion {
  category: string;
  question: string;
  rating: number; // 0, 1, 2
  status: 'Passed' | 'Failed';
  remarks: string;
}

export interface TalkTime {
  participant: string;
  percentage: number;
}

export interface ObjectiveMetrics {
  talk_time_distribution: TalkTime[];
  interruption_count: number;
  speech_rate_avg_wpm: number;
}

export interface SentimentFinding {
  timestamp: string;
  timestamp_sec: number;
  verbatim: string;
  analysis: string;
  sentiment: 'positive' | 'negative' | 'neutral';
}

export interface AuditResponse {
  overall: Overall;
  evaluation_table: EvaluationCriterion[];
  objective_metrics: ObjectiveMetrics;
  risk_flags: RiskFlag[];
  sentiment_analysis: SentimentFinding[];
  table_html: string;
  email: Email;
}

export interface StoredAudit {
  id: string;
  createdAt: string;
  metadata: AuditMetadata;
  data: AuditResponse;
}
