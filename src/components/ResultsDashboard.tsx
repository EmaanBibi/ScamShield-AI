import { AlertTriangle, CheckCircle2, Loader2, Shield, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RiskBadge } from "@/components/RiskBadge";
import { MESSAGE_TYPE_LABELS, type AnalysisResult } from "@/lib/scam-types";
import { cn } from "@/lib/utils";

interface ResultsDashboardProps {
  result: AnalysisResult | null;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const METER_COLORS = {
  Low: "bg-risk-low",
  Medium: "bg-risk-medium",
  High: "bg-risk-high",
} as const;

const SCORE_TEXT_COLORS = {
  Low: "text-risk-low",
  Medium: "text-risk-medium",
  High: "text-risk-high",
} as const;

export function ResultsDashboard({
  result,
  isLoading = false,
  error = null,
  onRetry,
}: ResultsDashboardProps) {
  if (isLoading) {
    return (
      <section
        aria-live="polite"
        className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center"
      >
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        <h2 className="mt-4 text-base font-semibold text-foreground">
          Scanning for scam signals...
        </h2>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">
          Checking urgency cues, credential requests, impersonation, and link patterns.
        </p>
      </section>
    );
  }

  if (error && !result) {
    return (
      <section
        role="alert"
        className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-risk-high-border bg-risk-high-bg p-8 text-center"
      >
        <ShieldAlert className="size-8 text-risk-high" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-risk-high">Analysis failed</h2>
        <p className="mt-1 max-w-sm text-sm text-foreground">{error}</p>
        {onRetry && (
          <Button type="button" variant="outline" onClick={onRetry} className="mt-4">
            Try again
          </Button>
        )}
      </section>
    );
  }

  if (!result) {
    return (
      <section className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 p-8 text-center">
        <Shield className="size-9 text-muted-foreground/70" aria-hidden="true" />
        <h2 className="mt-3 text-base font-semibold text-foreground">No analysis yet</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Enter a suspicious message or URL on the left, or pick a sample to see the full risk
          assessment.
        </p>
      </section>
    );
  }

  const formattedDate = new Date(result.createdAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <section
      aria-label="Risk assessment results"
      className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {MESSAGE_TYPE_LABELS[result.messageType]} · {formattedDate}
          </p>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span
              className={cn(
                "font-mono text-4xl font-bold tracking-tight",
                SCORE_TEXT_COLORS[result.riskLevel],
              )}
            >
              {result.riskScore}
            </span>
            <span className="text-sm text-muted-foreground">/ 100 risk score</span>
          </div>
        </div>
        <RiskBadge level={result.riskLevel} className="text-sm" />
      </div>

      <div className="mt-4">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={result.riskScore}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              METER_COLORS[result.riskLevel],
            )}
            style={{ width: `${result.riskScore}%` }}
          />
        </div>
      </div>

      <div className="mt-5 rounded-lg bg-muted/60 p-3.5">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Analyzed content
        </p>
        <p className="mt-1 break-words font-mono text-xs leading-relaxed text-foreground">
          {result.content}
        </p>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-foreground">Explanation</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{result.explanation}</p>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-foreground">Warning signs</h3>
        <ul className="mt-2 space-y-2">
          {result.warningSigns.map((sign) => (
            <li key={sign} className="flex items-start gap-2 text-sm text-foreground">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0 text-risk-medium"
                aria-hidden="true"
              />
              <span>{sign}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="text-sm font-semibold text-foreground">Recommended actions</h3>
        <ul className="mt-2 space-y-2">
          {result.recommendedActions.map((action) => (
            <li key={action} className="flex items-start gap-2 text-sm text-foreground">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{action}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
