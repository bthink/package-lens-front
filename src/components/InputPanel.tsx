"use client";

import { useRef, useState, useCallback } from "react";

interface Props {
  onAnalyze: (content: string) => void;
  loading: boolean;
}

const EXAMPLE_URL =
  "https://raw.githubusercontent.com/facebook/react/main/package.json";

export function InputPanel({ onAnalyze, loading }: Props) {
  const [tab, setTab] = useState<"file" | "url">("file");
  const [url, setUrl] = useState("");
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const readFile = useCallback((file: File) => {
    if (!file.name.endsWith(".json")) {
      setError("Please drop a .json file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setFileContent(e.target?.result as string);
      setFileName(file.name);
      setError(null);
    };
    reader.readAsText(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) readFile(file);
    },
    [readFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) readFile(file);
    },
    [readFile]
  );

  const handleSubmit = () => {
    setError(null);

    if (tab === "file") {
      if (!fileContent) {
        setError("Drop or select a package.json file first.");
        return;
      }
      onAnalyze(fileContent);
    } else {
      if (!url.trim()) {
        setError("Enter a URL to a package.json file.");
        return;
      }
      // Signal URL input with a prefix — page.tsx handles the actual fetch
      onAnalyze(`__url__:${url.trim()}`);
    }
  };

  const tabStyle = (active: boolean) =>
    `px-5 py-2 text-sm font-mono uppercase tracking-widest transition-all duration-150 cursor-pointer ${
      active
        ? "text-amber border-b-2 border-amber"
        : "text-dim hover:text-ink"
    }`;

  return (
    <div className="w-full rounded-lg border border-edge bg-surface overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-edge">
        <button className={tabStyle(tab === "file")} onClick={() => setTab("file")}>
          File upload
        </button>
        <button className={tabStyle(tab === "url")} onClick={() => setTab("url")}>
          URL
        </button>
      </div>

      <div className="p-6 space-y-5">
        {tab === "file" ? (
          <div
            className={`relative rounded-md transition-all duration-200 cursor-pointer ${
              dragging
                ? "border-2 border-amber bg-amber-dim"
                : fileName
                ? "border-2 border-emerald bg-emerald-dim"
                : "border-dashed-amber bg-surface2"
            }`}
            style={{ minHeight: "160px" }}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={handleFileChange}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
              {fileName ? (
                <>
                  <span className="text-2xl">✓</span>
                  <p className="font-mono text-emerald text-sm">{fileName}</p>
                  <p className="text-dim text-xs">Click to change file</p>
                </>
              ) : (
                <>
                  <UploadIcon dragging={dragging} />
                  <p className="text-ink text-sm">
                    Drop <span className="font-mono text-amber">package.json</span> here
                  </p>
                  <p className="text-dim text-xs">or click to browse</p>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://raw.githubusercontent.com/.../package.json"
              className="w-full bg-surface2 border border-edge rounded-md px-4 py-3 font-mono text-sm text-ink placeholder-dim focus:outline-none focus:border-amber transition-colors"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
            <button
              className="text-dim text-xs font-mono hover:text-amber transition-colors cursor-pointer"
              onClick={() => setUrl(EXAMPLE_URL)}
            >
              → try with React&apos;s package.json
            </button>
          </div>
        )}

        {error && (
          <p className="font-mono text-rose text-xs border border-rose-dim rounded px-3 py-2">
            ✗ {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3.5 rounded-md font-sans font-700 text-sm uppercase tracking-widest transition-all duration-200 cursor-pointer disabled:cursor-not-allowed"
          style={{
            background: loading ? "var(--color-surface2)" : "var(--color-amber)",
            color: loading ? "var(--color-dim)" : "var(--color-canvas)",
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <SpinnerIcon />
              Analyzing dependencies…
            </span>
          ) : (
            "→ Analyze"
          )}
        </button>
      </div>
    </div>
  );
}

function UploadIcon({ dragging }: { dragging: boolean }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 24 24"
      fill="none"
      stroke={dragging ? "var(--color-amber)" : "var(--color-dim)"}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transition: "stroke 0.2s" }}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="animate-spin-slow"
    >
      <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  );
}
