"use client";

import { useState, useEffect } from "react";
import type { AnalysisResult } from "package-lens";
import { formatAgentPrompt } from "@/lib/formatPrompt";

interface Props {
  result: AnalysisResult;
}

export function ResultsDashboard({ result }: Props) {
  const { meta, stack, health, actions, scripts, bundleImpact } = result;

  const high = actions.filter((a) => a.priority === "high");
  const medium = actions.filter((a) => a.priority === "medium");
  const low = actions.filter((a) => a.priority === "low");

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header row */}
      <div className="flex flex-wrap items-start gap-6 pt-2">
        <ScoreGauge score={health.score} />
        <div className="flex-1 min-w-0 space-y-4 pt-2">
          <div>
            <p className="font-mono text-dim text-xs uppercase tracking-widest mb-1">
              Package
            </p>
            <p className="text-ink font-sans font-700 text-xl leading-tight">
              {meta.name || "unnamed"}
              {meta.version && (
                <span className="font-mono font-400 text-sm text-dim ml-2">
                  v{meta.version}
                </span>
              )}
            </p>
          </div>

          <StackBadges stack={stack} />

          <HealthCards
            outdated={health.outdated.length}
            vulns={health.vulnerabilities.length}
            dupes={health.duplicates.length}
            missingScripts={scripts.missing.length}
          />
        </div>
      </div>

      <Divider label="actions" />

      {/* Actions */}
      {high.length > 0 && (
        <ActionGroup
          label="High priority"
          color="rose"
          items={high}
          delay="animate-fade-up-delay-1"
        />
      )}
      {medium.length > 0 && (
        <ActionGroup
          label="Medium priority"
          color="amber"
          items={medium}
          delay="animate-fade-up-delay-2"
        />
      )}
      {low.length > 0 && (
        <ActionGroup
          label="Low priority"
          color="dim"
          items={low}
          delay="animate-fade-up-delay-3"
        />
      )}
      {actions.length === 0 && (
        <div className="rounded-md border border-emerald bg-emerald-dim px-5 py-4">
          <p className="font-mono text-emerald text-sm">
            ✓ No actions needed — package.json looks healthy!
          </p>
        </div>
      )}

      {/* Bundle impact */}
      {bundleImpact.length > 0 && (
        <>
          <Divider label="bundle impact" />
          <BundleTable entries={bundleImpact} />
        </>
      )}

      <Divider label="agent prompt" />
      <CopyPromptButton result={result} />
    </div>
  );
}

// ─── Score Gauge ─────────────────────────────────────────────────────────────

function ScoreGauge({ score }: { score: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(t);
  }, [score]);

  const r = 54;
  const circ = 2 * Math.PI * r;
  const progress = Math.min(Math.max(score, 0), 100) / 100;
  const offset = circ - progress * circ;

  const color =
    score >= 75
      ? "var(--color-emerald)"
      : score >= 50
      ? "var(--color-amber)"
      : "var(--color-rose)";

  const label = score >= 75 ? "Healthy" : score >= 50 ? "Fair" : "Critical";

  return (
    <div className="flex flex-col items-center gap-1 shrink-0">
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" width="144" height="144" style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke="var(--color-edge)"
            strokeWidth="8"
          />
          <circle
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={visible ? offset : circ}
            style={{
              transition: "stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-sans font-800 text-4xl leading-none"
            style={{ color }}
          >
            {score}
          </span>
          <span className="font-mono text-dim text-xs mt-0.5">/ 100</span>
        </div>
      </div>
      <span className="font-mono text-xs uppercase tracking-widest" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

// ─── Stack Badges ─────────────────────────────────────────────────────────────

function StackBadges({
  stack,
}: {
  stack: AnalysisResult["stack"];
}) {
  const tags = [
    stack.framework,
    ...stack.testing,
    ...stack.styling,
  ].filter((t): t is string => !!t);

  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="font-mono text-xs px-2.5 py-1 rounded border border-edge2 text-dim uppercase tracking-wider"
          style={{ background: "var(--color-surface2)" }}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

// ─── Health Cards ─────────────────────────────────────────────────────────────

function HealthCards({
  outdated,
  vulns,
  dupes,
  missingScripts,
}: {
  outdated: number;
  vulns: number;
  dupes: number;
  missingScripts: number;
}) {
  const cards = [
    { label: "Outdated", value: outdated, bad: outdated > 0 ? "amber" : null },
    { label: "Vulns", value: vulns, bad: vulns > 0 ? "rose" : null },
    { label: "Dupes", value: dupes, bad: dupes > 0 ? "amber" : null },
    { label: "Scripts", value: missingScripts, bad: missingScripts > 0 ? "dim" : null },
  ] as const;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {cards.map(({ label, value, bad }) => {
        const color =
          bad === "rose"
            ? "var(--color-rose)"
            : bad === "amber"
            ? "var(--color-amber)"
            : bad === "dim"
            ? "var(--color-dim)"
            : "var(--color-emerald)";

        return (
          <div
            key={label}
            className="rounded border border-edge bg-surface2 px-2 py-2.5 text-center"
          >
            <p
              className="font-sans font-700 text-xl leading-none"
              style={{ color }}
            >
              {value}
            </p>
            <p className="font-mono text-dim text-xs mt-1 uppercase tracking-wider">
              {label}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Action Group ─────────────────────────────────────────────────────────────

type Color = "rose" | "amber" | "dim";

function ActionGroup({
  label,
  color,
  items,
  delay,
}: {
  label: string;
  color: Color;
  items: { priority: string; action: string }[];
  delay: string;
}) {
  const borderColor =
    color === "rose"
      ? "var(--color-rose)"
      : color === "amber"
      ? "var(--color-amber)"
      : "var(--color-dim)";

  const textColor =
    color === "rose"
      ? "var(--color-rose)"
      : color === "amber"
      ? "var(--color-amber)"
      : "var(--color-dim)";

  return (
    <div className={`space-y-2 ${delay}`}>
      <p
        className="font-mono text-xs uppercase tracking-widest"
        style={{ color: textColor }}
      >
        {label}
      </p>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <ActionItem key={i} action={item.action} borderColor={borderColor} />
        ))}
      </div>
    </div>
  );
}

function ActionItem({
  action,
  borderColor,
}: {
  action: string;
  borderColor: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(action).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div
      className="flex items-start gap-3 rounded-r-md px-4 py-3 group"
      style={{
        borderLeft: `3px solid ${borderColor}`,
        background: "var(--color-surface)",
      }}
    >
      <span className="font-mono text-dim text-xs mt-0.5 shrink-0 select-none">›</span>
      <p className="font-mono text-ink text-sm flex-1 leading-relaxed">{action}</p>
      <button
        onClick={copy}
        className="shrink-0 font-mono text-xs text-dim hover:text-ink transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
        aria-label="Copy action"
      >
        {copied ? "✓" : "copy"}
      </button>
    </div>
  );
}

// ─── Bundle Table ─────────────────────────────────────────────────────────────

function BundleTable({ entries }: { entries: AnalysisResult["bundleImpact"] }) {
  const sorted = [...entries].sort((a, b) => {
    const sizeA = parseFloat(a.sizeGzip);
    const sizeB = parseFloat(b.sizeGzip);
    return sizeB - sizeA;
  });

  return (
    <div className="overflow-x-auto rounded-md border border-edge">
      <table className="w-full text-sm">
        <thead>
          <tr
            className="border-b border-edge"
            style={{ background: "var(--color-surface2)" }}
          >
            {["Package", "Gzip size", "Tree-shakeable", "Note"].map((h) => (
              <th
                key={h}
                className="px-4 py-2.5 text-left font-mono text-dim text-xs uppercase tracking-widest"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((entry, i) => (
            <tr
              key={entry.name}
              className="border-b border-edge last:border-0 transition-colors"
              style={{
                background:
                  i % 2 === 0 ? "var(--color-surface)" : "var(--color-surface2)",
              }}
            >
              <td className="px-4 py-2.5 font-mono text-amber text-xs max-w-[140px] truncate" title={entry.name}>
                {entry.name}
              </td>
              <td className="px-4 py-2.5 font-mono text-ink text-xs">
                {entry.sizeGzip}
              </td>
              <td className="px-4 py-2.5 font-mono text-xs">
                <span
                  style={{
                    color: entry.treeshakeable
                      ? "var(--color-emerald)"
                      : "var(--color-rose)",
                  }}
                >
                  {entry.treeshakeable ? "yes" : "no"}
                </span>
              </td>
              <td className="px-4 py-2.5 font-mono text-dim text-xs max-w-[200px] truncate" title={entry.recommendation ?? ""}>
                {entry.recommendation ?? "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Copy Prompt Button ───────────────────────────────────────────────────────

function CopyPromptButton({ result }: { result: AnalysisResult }) {
  const [state, setState] = useState<"idle" | "copied">("idle");

  const copy = () => {
    const prompt = formatAgentPrompt(result);
    navigator.clipboard.writeText(prompt).then(() => {
      setState("copied");
      setTimeout(() => setState("idle"), 2500);
    });
  };

  return (
    <button
      onClick={copy}
      className="w-full rounded-md py-4 font-sans font-700 text-sm uppercase tracking-widest transition-all duration-200 cursor-pointer flex items-center justify-center gap-2.5"
      style={{
        background:
          state === "copied"
            ? "var(--color-emerald-dim)"
            : "var(--color-surface2)",
        color:
          state === "copied" ? "var(--color-emerald)" : "var(--color-amber)",
        border: `1.5px solid ${
          state === "copied" ? "var(--color-emerald)" : "var(--color-amber)"
        }`,
      }}
    >
      {state === "copied" ? (
        <>
          <span>✓</span> Copied to clipboard
        </>
      ) : (
        <>
          <CopyIcon />
          Copy as agent prompt
        </>
      )}
    </button>
  );
}

function CopyIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────────

function Divider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="flex-1 h-px" style={{ background: "var(--color-edge)" }} />
      <span className="font-mono text-dim text-xs uppercase tracking-widest">
        {label}
      </span>
      <div className="flex-1 h-px" style={{ background: "var(--color-edge)" }} />
    </div>
  );
}
