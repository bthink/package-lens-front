"use client";

import { useState, useRef } from "react";
import type { AnalysisResult } from "package-lens";
import { InputPanel } from "@/components/InputPanel";
import { ResultsDashboard } from "@/components/ResultsDashboard";

export default function Home() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = async (contentOrSignal: string) => {
    setError(null);
    setLoading(true);
    setResult(null);

    try {
      const isUrl = contentOrSignal.startsWith("__url__:");
      const body = isUrl
        ? { url: contentOrSignal.slice("__url__:".length) }
        : { content: contentOrSignal };

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = (await res.json()) as AnalysisResult & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Analysis failed.");
        return;
      }

      setResult(data);
      setTimeout(
        () => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
        100
      );
    } catch {
      setError("Network error — check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--color-canvas)" }}>
      {/* Header */}
      <header
        className="border-b flex items-center justify-between px-6 py-4"
        style={{
          borderColor: "var(--color-edge)",
          background: "var(--color-surface)",
        }}
      >
        <div className="flex items-center gap-3">
          <LensIcon />
          <span
            className="font-sans font-700 text-base tracking-tight"
            style={{ color: "var(--color-ink)" }}
          >
            package-lens
          </span>
        </div>
        <nav className="flex items-center gap-5">
          <a
            href="https://www.npmjs.com/package/package-lens"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs uppercase tracking-widest transition-colors"
            style={{ color: "var(--color-dim)" }}
            onMouseEnter={(e) =>
              ((e.target as HTMLElement).style.color = "var(--color-amber)")
            }
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.color = "var(--color-dim)")
            }
          >
            npm ↗
          </a>
          <a
            href="https://github.com/bartoszfink/package-lens"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs uppercase tracking-widest transition-colors"
            style={{ color: "var(--color-dim)" }}
            onMouseEnter={(e) =>
              ((e.target as HTMLElement).style.color = "var(--color-amber)")
            }
            onMouseLeave={(e) =>
              ((e.target as HTMLElement).style.color = "var(--color-dim)")
            }
          >
            github ↗
          </a>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-16 space-y-12">
        {/* Hero */}
        <section className="space-y-5">
          <div className="space-y-1">
            <p
              className="font-mono text-xs uppercase tracking-widest"
              style={{ color: "var(--color-amber)" }}
            >
              ● package-lens
            </p>
            <h1
              className="font-sans font-800 leading-[1.05]"
              style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", color: "var(--color-ink)" }}
            >
              Dependency health
              <br />
              <span style={{ color: "var(--color-amber)" }}>at a glance.</span>
            </h1>
          </div>
          <p
            className="text-base leading-relaxed max-w-xl"
            style={{ color: "var(--color-dim)" }}
          >
            Drop your{" "}
            <code
              className="font-mono text-sm px-1.5 py-0.5 rounded"
              style={{
                background: "var(--color-surface2)",
                color: "var(--color-amber)",
                border: "1px solid var(--color-edge)",
              }}
            >
              package.json
            </code>{" "}
            and get a full diagnostic report — outdated packages, security
            vulnerabilities, bundle weight, missing scripts — plus an AI-ready
            prompt to fix everything in one go.
          </p>

          <FeaturePills />
        </section>

        {/* Input */}
        <section>
          <InputPanel onAnalyze={handleAnalyze} loading={loading} />
        </section>

        {/* Results */}
        {error && (
          <div
            className="rounded-md px-5 py-4 border font-mono text-sm"
            style={{
              background: "var(--color-rose-dim)",
              borderColor: "var(--color-rose)",
              color: "var(--color-rose)",
            }}
          >
            ✗ {error}
          </div>
        )}

        {result && (
          <section ref={resultsRef} className="scroll-mt-8">
            <ResultsDashboard result={result} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer
        className="border-t px-6 py-6 mt-20"
        style={{ borderColor: "var(--color-edge)" }}
      >
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-xs" style={{ color: "var(--color-dim)" }}>
            Built with{" "}
            <a
              href="https://www.npmjs.com/package/package-lens"
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber hover:text-amber-glow transition-colors"
            >
              package-lens
            </a>{" "}
            · Open source, MIT
          </p>
          <p className="font-mono text-xs" style={{ color: "var(--color-dim)" }}>
            Data fetched from npm registry + OSV database
          </p>
        </div>
      </footer>
    </div>
  );
}

function LensIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--color-amber)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
      <line x1="11" y1="8" x2="11" y2="14" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

function FeaturePills() {
  const pills = [
    "Outdated packages",
    "CVE vulnerabilities",
    "Bundle weight",
    "Duplicate deps",
    "Missing scripts",
    "AI-ready prompt",
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {pills.map((pill) => (
        <span
          key={pill}
          className="font-mono text-xs px-3 py-1 rounded-full"
          style={{
            background: "var(--color-surface2)",
            color: "var(--color-dim)",
            border: "1px solid var(--color-edge)",
          }}
        >
          {pill}
        </span>
      ))}
    </div>
  );
}
