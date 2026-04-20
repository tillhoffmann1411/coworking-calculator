"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, Share2, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExportCard } from "./ExportCard";
import type { CalculatorInputs, CalculatorResults } from "@/lib/calculator";

interface ShareButtonProps {
  inputs: CalculatorInputs;
  results: CalculatorResults;
}

type ActionState = "idle" | "loading" | "done";

function isoDateStamp() {
  const d = new Date();
  const pad = (n: number) => `${n}`.padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function ShareButton({ inputs, results }: ShareButtonProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloadState, setDownloadState] = useState<ActionState>("idle");
  const [shareState, setShareState] = useState<ActionState>("idle");
  const [canShareFiles, setCanShareFiles] = useState(false);

  // Detect Web Share API with file support on the client only to avoid
  // SSR / hydration mismatches. The Share button is still rendered by default;
  // when the API isn't available we gracefully fall back to download.
  useEffect(() => {
    try {
      const probe = new File([new Blob(["x"])], "probe.png", {
        type: "image/png",
      });
      setCanShareFiles(
        typeof navigator !== "undefined" &&
          typeof navigator.share === "function" &&
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [probe] })
      );
    } catch {
      setCanShareFiles(false);
    }
  }, []);

  const generatePng = async (): Promise<{ blob: Blob; dataUrl: string } | null> => {
    const node = cardRef.current;
    if (!node) return null;

    const dataUrl = await toPng(node, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: "#f8fafc",
    });
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    return { blob, dataUrl };
  };

  const handleDownload = async () => {
    if (downloadState === "loading") return;
    setDownloadState("loading");
    try {
      const out = await generatePng();
      if (!out) throw new Error("Failed to render export");
      const link = document.createElement("a");
      link.href = out.dataUrl;
      link.download = `coworking-summary-${isoDateStamp()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadState("done");
      setTimeout(() => setDownloadState("idle"), 1500);
    } catch (err) {
      console.error("Export failed", err);
      setDownloadState("idle");
    }
  };

  const handleShare = async () => {
    if (shareState === "loading") return;
    setShareState("loading");
    try {
      const out = await generatePng();
      if (!out) throw new Error("Failed to render export");

      const file = new File(
        [out.blob],
        `coworking-summary-${isoDateStamp()}.png`,
        { type: "image/png" }
      );

      if (
        canShareFiles &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: "Coworking Profitability Snapshot",
          text: `Modelled EBITDA: ${Math.round(results.atTarget.ebitda).toLocaleString("de-DE")} € / month at ${inputs.occupancy.targetOccupancy}% occupancy.`,
        });
        setShareState("done");
      } else {
        // Fallback: download
        const link = document.createElement("a");
        link.href = out.dataUrl;
        link.download = `coworking-summary-${isoDateStamp()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShareState("done");
      }
      setTimeout(() => setShareState("idle"), 1500);
    } catch (err) {
      // User may cancel Web Share — treat as idle without an error surface
      if ((err as Error)?.name !== "AbortError") {
        console.error("Share failed", err);
      }
      setShareState("idle");
    }
  };

  const renderIcon = (state: ActionState, Default: typeof Download) => {
    if (state === "loading") return <Loader2 className="h-4 w-4 animate-spin" />;
    if (state === "done") return <Check className="h-4 w-4" />;
    return <Default className="h-4 w-4" />;
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Share is always available: on browsers without Web Share support
            it transparently falls back to the download path. */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleShare}
          disabled={shareState === "loading"}
          aria-label={
            canShareFiles ? "Share summary as image" : "Download summary as PNG"
          }
        >
          {renderIcon(shareState, Share2)}
          <span className="hidden sm:inline">
            {shareState === "done"
              ? canShareFiles
                ? "Shared"
                : "Saved"
              : "Share"}
          </span>
        </Button>
        {/* Explicit PNG download button — hidden on mobile to save horizontal
            space (Share already covers the common case there). */}
        <Button
          variant="default"
          size="sm"
          onClick={handleDownload}
          disabled={downloadState === "loading"}
          aria-label="Download summary as PNG"
          className="hidden sm:inline-flex"
        >
          {renderIcon(downloadState, Download)}
          <span className="hidden sm:inline">
            {downloadState === "loading"
              ? "Exporting…"
              : downloadState === "done"
                ? "Saved"
                : "Export PNG"}
          </span>
        </Button>
      </div>

      {/* Off-screen render target for html-to-image.
          We keep it visible-but-offscreen so fonts/backgrounds lay out correctly. */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          top: 0,
          left: -10000,
          pointerEvents: "none",
          opacity: 0,
        }}
      >
        <ExportCard ref={cardRef} inputs={inputs} results={results} />
      </div>
    </>
  );
}
