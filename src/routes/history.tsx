import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { HistoryList } from "@/components/HistoryList";
import { ResultsDashboard } from "@/components/ResultsDashboard";
import { Button } from "@/components/ui/button";
import { filterHistory, loadHistory, saveHistory } from "@/lib/scam-history";
import type { AnalysisResult, HistoryFilters } from "@/lib/scam-types";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Analysis History — ScamShield AI" },
      {
        name: "description",
        content: "Search, filter, and review your saved ScamShield AI scam risk assessments.",
      },
      { property: "og:title", content: "Analysis History — ScamShield AI" },
      {
        property: "og:description",
        content: "Search, filter, and review your saved ScamShield AI scam risk assessments.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [loaded, setLoaded] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<HistoryFilters>({
    query: "",
    messageType: "all",
    riskLevel: "all",
  });

  useEffect(() => {
    const loaded = loadHistory();
    setHistory(loaded);
    if (loaded[0]) setSelectedId(loaded[0].id);
    setLoaded(true);
  }, []);

  const filtered = useMemo(() => filterHistory(history, filters), [history, filters]);

  const selectedResult = useMemo(
    () => filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  function handleSelect(item: AnalysisResult) {
    setSelectedId(item.id);
    // On stacked layouts the details panel is below the list, so bring it into view.
    if (window.innerWidth < 1024) {
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }

  function handleDelete(id: string) {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
    if (selectedId === id) {
      setSelectedId(null);
    }
    toast.success("Analysis removed from history");
  }

  function handleClearAll() {
    setHistory([]);
    setSelectedId(null);
    saveHistory([]);
    toast.success("Analysis history cleared");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Analysis History
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Saved locally in this browser. Search, filter, or inspect any past risk assessment.
          </p>
        </div>
        <Button asChild size="sm">
          <Link to="/">New analysis</Link>
        </Button>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          {!loaded ? (
            <p className="rounded-xl border border-dashed border-border bg-card/60 p-10 text-center text-sm text-muted-foreground">
              Loading saved analyses...
            </p>
          ) : (
            <HistoryList
              items={filtered}
              totalCount={history.length}
              selectedId={selectedResult?.id ?? null}
              filters={filters}
              onFiltersChange={setFilters}
              onSelect={handleSelect}
              onDelete={handleDelete}
              onClearAll={handleClearAll}
            />
          )}
        </div>
        <div ref={resultsRef} className="scroll-mt-20 lg:col-span-6">
          <ResultsDashboard result={selectedResult} />
        </div>
      </div>
    </div>
  );
}
