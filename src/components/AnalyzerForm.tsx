import { Loader2, Mail, MessageSquare, Share2, Link2, ShieldAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MESSAGE_TYPE_LABELS, type MessageType } from "@/lib/scam-types";
import { cn } from "@/lib/utils";

interface AnalyzerFormProps {
  content: string;
  messageType: MessageType;
  isLoading: boolean;
  error: string | null;
  onContentChange: (value: string) => void;
  onMessageTypeChange: (type: MessageType) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const TYPE_OPTIONS: { value: MessageType; label: string; icon: typeof MessageSquare }[] = [
  { value: "sms", label: MESSAGE_TYPE_LABELS.sms, icon: MessageSquare },
  { value: "email", label: MESSAGE_TYPE_LABELS.email, icon: Mail },
  { value: "social", label: MESSAGE_TYPE_LABELS.social, icon: Share2 },
  { value: "url", label: MESSAGE_TYPE_LABELS.url, icon: Link2 },
];

const QUICK_SAMPLES: { label: string; type: MessageType; text: string }[] = [
  {
    label: "Bank SMS",
    type: "sms",
    text: "URGENT: Your Chase account is locked. Verify your identity within 24 hours at http://secure-alert.chase-check.xyz",
  },
  {
    label: "PayPal Email",
    type: "email",
    text: "Dear customer, your PayPal invoice of $420 is due. Reply with your verification code to cancel.",
  },
  {
    label: "Suspicious URL",
    type: "url",
    text: "http://192.168.10.45/login-verify/account-update",
  },
  {
    label: "Safe Link",
    type: "url",
    text: "https://docs.github.com/en/authentication/securing-your-account",
  },
];

export function AnalyzerForm({
  content,
  messageType,
  isLoading,
  error,
  onContentChange,
  onMessageTypeChange,
  onSubmit,
  onReset,
}: AnalyzerFormProps) {
  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-foreground">Analyze suspicious content</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Paste a message, email, social DM, or link to assess scam risk.
        </p>
      </div>

      <fieldset className="mb-4">
        <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Message type
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
          {TYPE_OPTIONS.map(({ value, label, icon: Icon }) => {
            const active = messageType === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onMessageTypeChange(value)}
                aria-pressed={active}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mb-3">
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="scam-input"
            className="text-xs font-semibold tracking-wide text-muted-foreground uppercase"
          >
            {messageType === "url" ? "Suspicious URL" : "Suspicious content"}
          </label>
          <span className="font-mono text-xs text-muted-foreground">{content.length} chars</span>
        </div>
        <Textarea
          id="scam-input"
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder={
            messageType === "url"
              ? "https://suspicious-domain.xyz/verify-account"
              : "Paste the suspicious message or email here..."
          }
          rows={5}
          disabled={isLoading}
          className="resize-y bg-background font-sans text-sm"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-risk-high-border bg-risk-high-bg px-3 py-2.5 text-sm text-risk-high"
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={isLoading} className="min-w-36">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
              Analyzing...
            </>
          ) : (
            "Analyze Risk"
          )}
        </Button>
        {content.length > 0 && (
          <Button type="button" variant="outline" onClick={onReset} disabled={isLoading}>
            <X className="mr-1.5 size-4" aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Try a sample:</p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              disabled={isLoading}
              onClick={() => {
                onMessageTypeChange(sample.type);
                onContentChange(sample.text);
              }}
              className="rounded-md border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}
