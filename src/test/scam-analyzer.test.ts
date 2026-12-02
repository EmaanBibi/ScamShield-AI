import { describe, expect, it, beforeEach } from "vitest";
import { analyzeContent, getRiskLevel } from "@/lib/scam-analyzer";
import { MAX_HISTORY_ITEMS, addToHistory } from "@/lib/scam-history";
import { DEMO_HISTORY, filterHistory, loadHistory, saveHistory } from "@/lib/scam-history";

describe("scam-analyzer", () => {
  it("scores high-risk phishing SMS above 65 with High risk level", async () => {
    const res = await analyzeContent(
      "URGENT: Your Chase account is suspended. Verify your identity within 24 hours at http://secure-alert.chase-check.xyz",
      "sms",
      { delayMs: 0 },
    );
    expect(res.riskScore).toBeGreaterThanOrEqual(65);
    expect(res.riskLevel).toBe("High");
    expect(res.warningSigns.length).toBeGreaterThan(1);
    expect(res.recommendedActions.length).toBeGreaterThan(0);
  });

  it("scores benign HTTPS URL as Low risk", async () => {
    const res = await analyzeContent("https://docs.github.com/en/authentication", "url", {
      delayMs: 0,
    });
    expect(res.riskScore).toBeLessThan(30);
    expect(res.riskLevel).toBe("Low");
  });

  it("rejects empty input and invalid URLs", async () => {
    await expect(analyzeContent("   ", "sms", { delayMs: 0 })).rejects.toThrow();
    await expect(analyzeContent("not a url", "url", { delayMs: 0 })).rejects.toThrow();
  });

  it("does not flag ordinary domains or phrases as scam signals (regressions)", async () => {
    const official = await analyzeContent("https://www.microsoft.com/en-us/windows", "url", {
      delayMs: 0,
    });
    expect(official.riskLevel).toBe("Low");
    const nest = await analyzeContent("https://nest.com/support", "url", { delayMs: 0 });
    expect(nest.riskLevel).toBe("Low");
    const wont = await analyzeContent("Hi, I won't be able to make dinner tonight.", "sms", {
      delayMs: 0,
    });
    expect(wont.riskLevel).toBe("Low");
    const chase = await analyzeContent("Let's chase this up at the meeting tomorrow", "email", {
      delayMs: 0,
    });
    expect(chase.riskLevel).toBe("Low");
  });

  it("still flags real shortened links, raw IPs and lookalike brand domains", async () => {
    const short = await analyzeContent("http://bit.ly/3xYz", "url", { delayMs: 0 });
    expect(short.riskLevel).toBe("Medium");
    const ip = await analyzeContent("http://192.168.10.45/login-verify/account-update", "url", {
      delayMs: 0,
    });
    expect(ip.riskScore).toBeGreaterThanOrEqual(30);
    const fake = await analyzeContent("https://paypal.com.verify-login.xyz/signin", "url", {
      delayMs: 0,
    });
    expect(fake.riskLevel).not.toBe("Low");
  });

  it("returns a complete result object with a unique id", async () => {
    const a = await analyzeContent("Click below to claim your prize now", "sms", { delayMs: 0 });
    const b = await analyzeContent("Click below to claim your prize now", "sms", { delayMs: 0 });
    expect(a.id).not.toBe(b.id);
    expect(a.riskScore).toBe(b.riskScore);
    expect(a.explanation.length).toBeGreaterThan(0);
    expect(Number.isNaN(new Date(a.createdAt).getTime())).toBe(false);
  });

  it("maps score thresholds to risk levels", () => {
    expect(getRiskLevel(10)).toBe("Low");
    expect(getRiskLevel(45)).toBe("Medium");
    expect(getRiskLevel(80)).toBe("High");
  });
});

describe("scam-history", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("loads demo data on first visit and stays empty after clearing", () => {
    const initial = loadHistory();
    expect(initial.length).toBe(DEMO_HISTORY.length);

    saveHistory([]);
    expect(loadHistory()).toEqual([]);
  });

  it("filters history by query, messageType, and riskLevel", () => {
    const byType = filterHistory(DEMO_HISTORY, { query: "", messageType: "url", riskLevel: "all" });
    expect(byType.every((i) => i.messageType === "url")).toBe(true);

    const byQuery = filterHistory(DEMO_HISTORY, {
      query: "paypal",
      messageType: "all",
      riskLevel: "all",
    });
    expect(byQuery.length).toBe(1);
    expect(byQuery[0]?.id).toBe("demo-2");
  });

  it("demo entries match the live analyzer output", async () => {
    for (const demo of DEMO_HISTORY) {
      const live = await analyzeContent(demo.content, demo.messageType, { delayMs: 0 });
      expect(live.riskScore).toBe(demo.riskScore);
      expect(live.riskLevel).toBe(demo.riskLevel);
    }
  });

  it("adds new analyses to the top, persists them and caps the list", async () => {
    const result = await analyzeContent("Your parcel fee is unpaid, act now", "sms", {
      delayMs: 0,
    });
    const next = addToHistory(result);
    expect(next[0]?.id).toBe(result.id);
    expect(loadHistory()[0]?.id).toBe(result.id);
    expect(next.length).toBe(DEMO_HISTORY.length + 1);

    saveHistory(
      Array.from({ length: MAX_HISTORY_ITEMS + 5 }, (_, i) => ({ ...result, id: `x${i}` })),
    );
    expect(addToHistory(result).length).toBe(MAX_HISTORY_ITEMS);
  });

  it("ignores corrupted localStorage entries instead of crashing", () => {
    window.localStorage.setItem(
      "scamshield_history_v1",
      JSON.stringify([{ id: 1 }, null, DEMO_HISTORY[0]]),
    );
    expect(loadHistory().map((i) => i.id)).toEqual(["demo-1"]);
    window.localStorage.setItem("scamshield_history_v1", "{not json");
    expect(loadHistory().length).toBe(DEMO_HISTORY.length);
  });
});
