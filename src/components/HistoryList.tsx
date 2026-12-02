import { useState } from "react";
import { Search, Trash2, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RiskBadge } from "@/components/RiskBadge";
import {
  MESSAGE_TYPE_LABELS,
  type AnalysisResult,
  type HistoryFilters,
  type MessageType,
  type RiskLevel,
} from "@/lib/scam-types";
import { cn } from "@/lib/utils";

interface HistoryListProps {
  items: AnalysisResult[];
  totalCount: number;
  selectedId: string | null;
  filters: HistoryFilters;
  onFiltersChange: (next: HistoryFilters) => void;
  onSelect: (item: AnalysisResult) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryList({
  items,
  totalCount,
  selectedId,
  filters,
  onFiltersChange,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryListProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const hasActiveFilters =
    filters.query.trim() !== "" || filters.messageType !== "all" || filters.riskLevel !== "all";

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.query}
              onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
              placeholder="Search history..."
              aria-label="Search analysis history"
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by message type"
              value={filters.messageType}
              onChange={(e) =>
                onFiltersChange({ ...filters, messageType: e.target.value as MessageType | "all" })
              }
              className="h-9 rounded-md border border-input bg-background px-2.5 text-sm text-foreground"
            >
              <option value="all">All types</option>
              <option value="sms">SMS / Message</option>
              <option value="email">Email</option>
              <option value="social">Social Media</option>
              <option value="url">URL / Link</option>
            </select>
            <select
              aria-label="Filter by risk level"
              value={filters.riskLevel}
              onChange={(e) =>
                onFiltersChange({ ...filters, riskLevel: e.target.value as RiskLevel | "all" })
              }
              className="h-9 rounded-md border border-input bg-background px-2.5 text-sm text-foreground"
            >
              <option value="all">All risks</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>
            {totalCount > 0 &&
              (confirmClear ? (
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setConfirmClear(false);
                      onClearAll();
                    }}
                  >
                    Confirm clear
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmClear(true)}
                >
                  Clear history
                </Button>
              ))}
          </div>
        </div>
      </div>

      {totalCount === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 p-10 text-center">
          <History className="size-9 text-muted-foreground/70" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-foreground">No saved analyses</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Run an analysis on the Analyzer page and it will appear here automatically.
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 p-10 text-center">
          <Search className="size-8 text-muted-foreground/70" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-foreground">No matching analyses</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting your search or filter criteria.
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => onFiltersChange({ query: "", messageType: "all", riskLevel: "all" })}
            >
              Reset filters
            </Button>
          )}
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <li
                key={item.id}
                className={cn(
                  "group flex items-start justify-between gap-3 rounded-xl border bg-card p-4 transition-colors",
                  isSelected ? "border-primary bg-accent/40" : "border-border hover:bg-muted/40",
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge level={item.riskLevel} />
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {item.riskScore}/100
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {MESSAGE_TYPE_LABELS[item.messageType]}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 break-words text-sm text-foreground">
                    {item.content}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString(undefined, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Delete analysis"
                  onClick={() => onDelete(item.id)}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
