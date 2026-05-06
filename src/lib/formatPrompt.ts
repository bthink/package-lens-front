import type { AnalysisResult } from "package-lens";

export function formatAgentPrompt(result: AnalysisResult): string {
  const { meta, health, stack, actions, scripts, bundleImpact } = result;

  const high = actions.filter((a) => a.priority === "high");
  const medium = actions.filter((a) => a.priority === "medium");
  const low = actions.filter((a) => a.priority === "low");

  const stackParts = [
    stack.framework ? `framework: ${stack.framework}` : null,
    stack.testing.length ? `testing: ${stack.testing.join(", ")}` : null,
    stack.styling.length ? `styling: ${stack.styling.join(", ")}` : null,
  ].filter(Boolean);

  const heavyDeps = bundleImpact
    .filter((b) => b.recommendation !== null)
    .map((b) => `- **${b.name}** (${b.sizeGzip} gzipped): ${b.recommendation}`)
    .join("\n");

  const fmt = (items: { action: string }[]) =>
    items.length
      ? items.map((a, i) => `${i + 1}. ${a.action}`).join("\n")
      : "None.";

  return `# package.json Health Report: ${meta.name || "project"}${meta.version ? `@${meta.version}` : ""}

## Context
- Health score: **${health.score}/100**
- Package manager: ${meta.packageManager}
- Analyzed: ${new Date(meta.analyzedAt).toLocaleDateString()}
${stackParts.length ? `- Stack: ${stackParts.join(" | ")}` : ""}

## Summary of issues
- Outdated packages: ${health.outdated.length}
- Security vulnerabilities: ${health.vulnerabilities.length}
- Duplicate package groups: ${health.duplicates.length}
- Missing scripts: ${scripts.missing.length > 0 ? scripts.missing.join(", ") : "none"}

## Please fix the following issues in priority order

### 🔴 High priority (fix first)
${fmt(high)}

### 🟡 Medium priority
${fmt(medium)}

### 🟢 Low priority
${fmt(low)}
${
  heavyDeps
    ? `
## Bundle size concerns
${heavyDeps}
`
    : ""
}
## Instructions for the agent
Work through every issue above from high to low priority. For each package upgrade, update \`package.json\` and run the install command shown. For missing scripts, add them to the \`"scripts"\` field. Explain each change. Do not skip items.
`;
}
