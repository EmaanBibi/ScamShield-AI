import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { AnalyzerForm } from "@/components/AnalyzerForm";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { RiskBadge } from "@/components/RiskBadge";
import { analyzeContent } from "@/lib/scam-analyzer";
import { addToHistory, loadHistory } from "@/lib/scam-history";
import { MESSAGE_TYPE_LABELS, type AnalysisResult, type MessageType } from "@/lib/scam-types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Analyzer — ScamShield AI" },
      {
        name: "description",
        content:
          "Paste a suspicious message, email, social DM, or URL to get an instant scam risk assessment.",
      },
      { property: "og:title", content: "Analyzer — ScamShield AI" },
      {
        property: "og:description",
        content:
          "Paste a suspicious message, email, social DM, or URL to get an instant scam risk assessment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyzerPage,
});

function AnalyzerPage() {
  const [content, setContent] = useState("");
  const [messageType, setMessageType] = useState<MessageType>("sms");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  // On stacked (mobile/tablet) layouts the results sit below the form, so bring them into view.
  function revealResults() {
    if (typeof window === "undefined" || window.innerWidth >= 1024) return;
    requestAnimationFrame(() =>
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  async function handleAnalyze() {
    setError(null);
    setIsLoading(true);
    try {
      const result = await analyzeContent(content, messageType);
      setCurrentResult(result);
      setHistory(addToHistory(result));
      revealResults();
      toast.success(`Analysis complete — ${result.riskLevel} Risk (${result.riskScore}/100)`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not complete analysis. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleReset() {
    setContent("");
    setError(null);
  }

  const recentItems = history.slice(0, 3);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Scam Risk Analyzer
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Inspect suspicious texts, emails, social media messages, and links before you click or
          reply.
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <AnalyzerForm
            content={content}
            messageType={messageType}
            isLoading={isLoading}
            error={error}
            onContentChange={(val) => {
              setContent(val);
              if (error) setError(null);
            }}
            onMessageTypeChange={setMessageType}
            onSubmit={handleAnalyze}
            onReset={handleReset}
          />
        </div>
        <div ref={resultsRef} className="scroll-mt-20 lg:col-span-7">
          <ResultsDashboard result={currentResult} isLoading={isLoading} />
        </div>
      </div>

      {recentItems.length > 0 && (
        <section aria-label="Recent analyses" className="border-t border-border pt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Recent analyses</h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              View all ({history.length})
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {recentItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setCurrentResult(item);
                  setError(null);
                  revealResults();
                }}
                className="rounded-xl border border-border bg-card p-3.5 text-left transition-colors hover:bg-muted/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <RiskBadge level={item.riskLevel} />
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {item.riskScore}/100
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 break-words text-xs text-foreground">
                  {item.content}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {MESSAGE_TYPE_LABELS[item.messageType]}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
