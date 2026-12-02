import type { AnalysisResult, MessageType, RiskLevel } from "./scam-types";

interface SignalRule {
  pattern: RegExp;
  weight: number;
  warning: string;
  types?: MessageType[];
  /** Brand rule: ignore the hostname when it is the brand's own official domain. */
  ignoreOfficialHost?: boolean;
}

const OFFICIAL_HOSTS =
  /(^|\.)(irs\.gov|hmrc\.gov\.uk|fedex\.com|usps\.com|dhl\.com|paypal\.com|apple\.com|microsoft\.com|amazon\.com|bankofamerica\.com|chase\.com)$/i;

/** Removes the hostname from a URL when it belongs to a well-known official domain. */
function stripOfficialHost(value: string): string {
  try {
    const parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (OFFICIAL_HOSTS.test(parsed.hostname)) {
      return `${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // not a parsable URL: analyze the raw text
  }
  return value;
}

const SIGNAL_RULES: SignalRule[] = [
  {
    pattern:
      /\b(urgent|immediately|within 24 hours|account suspended|final notice|act now|locked)\b/i,
    weight: 22,
    warning: "Creates artificial urgency or threatens account suspension to rush your decision.",
  },
  {
    pattern:
      /\b(otp|verification code|pin|password|ssn|social security|credit card|cvv|bank details)\b/i,
    weight: 30,
    warning: "Requests sensitive credentials, payment details, or one-time security codes.",
  },
  {
    pattern: /\b(wire transfer|gift card|crypto|bitcoin|usdt|zelle|cashapp|western union)\b/i,
    weight: 26,
    warning: "Asks for irreversible payment methods commonly used in scams.",
  },
  {
    pattern:
      /\b(you(?:'ve| have)? won|winner|prize|lottery|inheritance|guaranteed return|double your|free iphone)\b/i,
    weight: 24,
    warning: "Promises an unexpected reward, prize, or unrealistic financial return.",
  },
  {
    pattern:
      /\b(irs|hmrc|fedex|usps|dhl|paypal|apple id|microsoft|amazon|bank of america|chase(?!\s+(?:up|this|that|it|down|after|him|her|them)\b))\b/i,
    weight: 16,
    ignoreOfficialHost: true,
    warning: "Impersonates a well-known brand, carrier, bank, or government agency.",
  },
  {
    pattern: /\b(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|shorturl\.at|cutt\.ly)\b/i,
    weight: 20,
    warning: "Uses a shortened link that hides the real destination domain.",
  },
  {
    pattern: /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}/i,
    weight: 28,
    warning: "Links directly to a raw IP address instead of a legitimate domain.",
  },
  {
    pattern: /(login|verify|secure|update|account)[-.]?(check|alert|support|billing)\./i,
    weight: 26,
    warning: "Uses a lookalike subdomain or security-themed URL to mimic an official portal.",
  },
  {
    pattern: /\.(xyz|top|click|gq|tk|ml|work|loan)\b/i,
    weight: 18,
    warning: "Uses a top-level domain frequently abused in phishing campaigns.",
  },
  {
    pattern: /\b(kindly|dear customer|valued user|click below|verify your identity)\b/i,
    weight: 12,
    warning: "Uses generic greeting or phrasing typical of mass phishing templates.",
  },
  {
    pattern: /\b(dm me|whatsapp me|telegram|invest with me|mentor)\b/i,
    weight: 18,
    warning: "Attempts to move the conversation off-platform to an unmonitored channel.",
    types: ["social"],
  },
];

function isValidUrlInput(value: string): boolean {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const parsed = new URL(candidate);
    return parsed.hostname.includes(".");
  } catch {
    return false;
  }
}

export function getRiskLevel(score: number): RiskLevel {
  if (score >= 65) return "High";
  if (score >= 30) return "Medium";
  return "Low";
}

function buildExplanation(level: RiskLevel, messageType: MessageType, matchCount: number): string {
  if (level === "High") {
    return `This ${messageType === "url" ? "URL" : "message"} triggered ${matchCount} high-confidence scam indicators, including pressure tactics or credential/payment harvesting patterns. Treat it as likely malicious.`;
  }
  if (level === "Medium") {
    return `This ${messageType === "url" ? "URL" : "message"} contains ${matchCount} suspicious pattern${matchCount === 1 ? "" : "s"} often seen in phishing or social engineering. Verify the sender independently before acting.`;
  }
  return "No strong scam indicators were detected in this content. Still exercise normal caution before clicking links or sharing personal information.";
}

function buildRecommendedActions(level: RiskLevel, messageType: MessageType): string[] {
  if (level === "High") {
    return [
      "Do not click any links, download attachments, or reply to the sender.",
      "If a real company is mentioned, open its official app or type its website directly to check your account.",
      "Block the sender and report the message as phishing or spam.",
      ...(messageType === "url"
        ? [
            "Close the page immediately if you already opened it and change any password you entered.",
          ]
        : ["Never share one-time codes, passwords, or payment details over messages."]),
    ];
  }
  if (level === "Medium") {
    return [
      "Verify the request using a trusted phone number or official website rather than replying directly.",
      "Inspect the full sender address or destination domain before interacting.",
      "Avoid sharing personal, financial, or login information until authenticity is confirmed.",
    ];
  }
  return [
    "Confirm you recognize the sender before taking any action.",
    "Hover over or inspect any links before opening them.",
  ];
}

/** Pure, synchronous scoring used by analyzeContent and by the demo data. */
export function scoreContent(
  content: string,
  messageType: MessageType,
): Omit<AnalysisResult, "id" | "createdAt"> {
  const warningSigns: string[] = [];
  let score = 8;

  for (const rule of SIGNAL_RULES) {
    if (rule.types && !rule.types.includes(messageType)) continue;
    const target =
      rule.ignoreOfficialHost && messageType === "url" ? stripOfficialHost(content) : content;
    if (rule.pattern.test(target)) {
      score += rule.weight;
      warningSigns.push(rule.warning);
    }
  }

  if (messageType === "url" && /^http:\/\//i.test(content)) {
    score += 14;
    warningSigns.push("Uses unencrypted HTTP instead of HTTPS.");
  }

  const riskScore = Math.min(98, Math.max(5, score));
  const riskLevel = getRiskLevel(riskScore);

  return {
    content,
    messageType,
    riskScore,
    riskLevel,
    warningSigns:
      warningSigns.length > 0
        ? warningSigns
        : ["No common phishing keywords, suspicious domains, or urgent payment demands detected."],
    explanation: buildExplanation(riskLevel, messageType, warningSigns.length),
    recommendedActions: buildRecommendedActions(riskLevel, messageType),
  };
}

/**
 * Local rule-based scam analysis service.
 * Replace the body of this function with a real AI API call when ready;
 * the input signature and returned AnalysisResult contract stay identical.
 */
export async function analyzeContent(
  rawInput: string,
  messageType: MessageType,
  options?: { delayMs?: number },
): Promise<AnalysisResult> {
  const content = rawInput.trim();
  if (!content) {
    throw new Error("Please enter a message or URL to analyze.");
  }
  if (content.length < 4) {
    throw new Error("Input is too short to analyze. Paste the full suspicious message or URL.");
  }
  if (messageType === "url" && !isValidUrlInput(content)) {
    throw new Error("Enter a valid URL (for example, https://example.com/verify).");
  }

  const delayMs = options?.delayMs ?? 550;
  if (delayMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  return {
    id: newId(),
    ...scoreContent(content, messageType),
    createdAt: new Date().toISOString(),
  };
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
