import { scoreContent } from "./scam-analyzer";
import type { AnalysisResult, HistoryFilters, MessageType } from "./scam-types";

const STORAGE_KEY = "scamshield_history_v1";
export const MAX_HISTORY_ITEMS = 100;

function buildDemo(
  id: string,
  messageType: MessageType,
  content: string,
  createdAt: string,
): AnalysisResult {
  return { id, createdAt, ...scoreContent(content, messageType) };
}

// Demo entries are scored by the real analyzer so they always match live results.
export const DEMO_HISTORY: AnalysisResult[] = [
  buildDemo(
    "demo-1",
    "sms",
    "URGENT: Your Chase bank account is suspended. Verify your identity within 24 hours at http://secure-alert.chase-check.xyz or your balance will be locked.",
    "2026-12-01T14:20:00.000Z",
  ),
  buildDemo(
    "demo-2",
    "email",
    "Dear customer, your PayPal invoice of $489.99 is ready. Kindly reply with your verification code if you did not authorize this charge.",
    "2026-12-01T09:45:00.000Z",
  ),
  buildDemo(
    "demo-3",
    "social",
    "Hey! I'm a crypto mentor helping people double your USDT in 7 days. DM me on Telegram for the private group.",
    "2026-11-30T18:10:00.000Z",
  ),
  buildDemo(
    "demo-4",
    "url",
    "https://docs.github.com/en/authentication/securing-your-account",
    "2026-11-29T11:05:00.000Z",
  ),
];

function isAnalysisResult(value: unknown): value is AnalysisResult {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v["id"] === "string" &&
    typeof v["content"] === "string" &&
    ["sms", "email", "social", "url"].includes(v["messageType"] as string) &&
    typeof v["riskScore"] === "number" &&
    ["Low", "Medium", "High"].includes(v["riskLevel"] as string) &&
    Array.isArray(v["warningSigns"]) &&
    typeof v["explanation"] === "string" &&
    Array.isArray(v["recommendedActions"]) &&
    typeof v["createdAt"] === "string" &&
    !Number.isNaN(new Date(v["createdAt"]).getTime())
  );
}

export function loadHistory(): AnalysisResult[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_HISTORY));
      return DEMO_HISTORY;
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isAnalysisResult) : DEMO_HISTORY;
  } catch {
    return DEMO_HISTORY;
  }
}

export function saveHistory(items: AnalysisResult[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / private-mode errors gracefully
  }
}

/** Prepends a result to the saved history (newest first), persists it, and returns the new list. */
export function addToHistory(result: AnalysisResult): AnalysisResult[] {
  const next = [result, ...loadHistory().filter((item) => item.id !== result.id)].slice(
    0,
    MAX_HISTORY_ITEMS,
  );
  saveHistory(next);
  return next;
}

export function filterHistory(items: AnalysisResult[], filters: HistoryFilters): AnalysisResult[] {
  const normalizedQuery = filters.query.trim().toLowerCase();
  return items.filter((item) => {
    if (filters.messageType !== "all" && item.messageType !== filters.messageType) return false;
    if (filters.riskLevel !== "all" && item.riskLevel !== filters.riskLevel) return false;
    if (!normalizedQuery) return true;
    return (
      item.content.toLowerCase().includes(normalizedQuery) ||
      item.explanation.toLowerCase().includes(normalizedQuery) ||
      item.warningSigns.some((w) => w.toLowerCase().includes(normalizedQuery))
    );
  });
}
