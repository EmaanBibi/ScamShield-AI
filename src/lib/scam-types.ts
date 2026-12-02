export type MessageType = "sms" | "email" | "social" | "url";

export type RiskLevel = "Low" | "Medium" | "High";

export interface AnalysisResult {
  id: string;
  content: string;
  messageType: MessageType;
  riskScore: number;
  riskLevel: RiskLevel;
  warningSigns: string[];
  explanation: string;
  recommendedActions: string[];
  createdAt: string;
}

export interface HistoryFilters {
  query: string;
  messageType: MessageType | "all";
  riskLevel: RiskLevel | "all";
}

export const MESSAGE_TYPE_LABELS: Record<MessageType, string> = {
  sms: "SMS / Message",
  email: "Email",
  social: "Social Media",
  url: "URL / Link",
};
