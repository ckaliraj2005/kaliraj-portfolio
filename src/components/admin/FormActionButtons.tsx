"use client";

import React from "react";
import { Rocket, Save } from "lucide-react";

interface FormActionButtonsProps {
  saving: boolean;
  publishing?: boolean;
  onCancel?: () => void;
  hasPublishAction?: boolean;
  onSelectPublishMode?: (publish: boolean) => void;
  draftLabel?: string;
  publishLabel?: string;
}

/** Shared Save Draft + Save & Publish Live submit buttons for admin forms and modals. */
export function FormActionButtons({
  saving,
  publishing = false,
  onCancel,
  hasPublishAction = false,
  onSelectPublishMode,
  draftLabel = "Save Draft",
  publishLabel = "Save & Publish Live",
}: FormActionButtonsProps) {
  const busy = saving || publishing;

  return (
    <div className="flex flex-wrap items-center justify-end gap-2.5">
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm disabled:opacity-60"
        >
          Cancel
        </button>
      )}
      <button
        type="submit"
        disabled={busy}
        onClick={() => onSelectPublishMode?.(false)}
        className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:border-blue-500/40 disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        <span>{saving && !publishing ? "Saving..." : draftLabel}</span>
      </button>
      {hasPublishAction && (
        <button
          type="submit"
          disabled={busy}
          onClick={() => onSelectPublishMode?.(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-500 disabled:opacity-60"
        >
          <Rocket className="h-4 w-4" />
          <span>{publishing ? "Publishing..." : publishLabel}</span>
        </button>
      )}
    </div>
  );
}
