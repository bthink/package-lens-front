import { analyze } from "package-lens";
import { writeFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export const maxDuration = 45;

function toRawGithubUrl(url: string): string {
  const githubBlob =
    /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/;
  const match = url.match(githubBlob);
  if (match) {
    const [, user, repo, rest] = match;
    return `https://raw.githubusercontent.com/${user}/${repo}/${rest}`;
  }
  return url;
}

async function fetchPackageJson(url: string): Promise<string> {
  const resolved = toRawGithubUrl(url.trim());
  const res = await fetch(resolved, {
    headers: { Accept: "application/json, text/plain" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
  }
  return res.text();
}

function validatePackageJson(content: string): void {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Invalid JSON — not a valid package.json file.");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Not a valid package.json — expected a JSON object.");
  }
}

export async function POST(req: Request) {
  let content: string;

  try {
    const body = (await req.json()) as { content?: string; url?: string };

    if (body.url) {
      content = await fetchPackageJson(body.url);
    } else if (body.content) {
      content = body.content;
    } else {
      return NextResponse.json(
        { error: "Provide either `content` or `url`." },
        { status: 400 }
      );
    }

    validatePackageJson(content);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request." },
      { status: 400 }
    );
  }

  const tmpPath = join(tmpdir(), `plens-${randomUUID()}.json`);

  try {
    await writeFile(tmpPath, content, "utf-8");
    const result = await analyze(tmpPath);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Analysis failed. Check that the file is a valid package.json.",
      },
      { status: 500 }
    );
  } finally {
    await unlink(tmpPath).catch(() => undefined);
  }
}
