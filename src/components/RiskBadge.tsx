import type { RiskLevel } from "@/lib/scam-types";
import { cn } from "@/lib/utils";

const RISK_STYLES: Record<RiskLevel, string> = {
  Low: "border-risk-low-border bg-risk-low-bg text-risk-low",
  Medium: "border-risk-medium-border bg-risk-medium-bg text-risk-medium",
  High: "border-risk-high-border bg-risk-high-bg text-risk-high",
};

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        RISK_STYLES[level],
        className,
      )}
    >
      {level} Risk
    </span>
  );
}
