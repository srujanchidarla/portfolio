"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** A shell command with a copy button, e.g. an npx install line. */
export default function CopyCommand({ command, label = "Copy command" }: { command: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); the text stays selectable.
    }
  };

  return (
    <div className="oss-cmd">
      <span className="oss-cmd__prompt" aria-hidden="true">$</span>
      <code className="oss-cmd__text">{command}</code>
      <button type="button" className="oss-cmd__copy" onClick={copy} aria-label={copied ? "Copied" : label}>
        {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Copied to clipboard" : ""}</span>
    </div>
  );
}
