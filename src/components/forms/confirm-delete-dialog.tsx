"use client";

import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";

export function ConfirmDeleteDialog({
  open,
  title = "削除の確認",
  message,
  confirmLabel = "削除する",
  cancelLabel = "キャンセル",
  isPending,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    panelRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        onCancel();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, isPending, onCancel]);

  if (!open) {
    return null;
  }

  const lines = message.split("\n").filter((line) => line.length > 0);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="閉じる"
        disabled={isPending}
        className="absolute inset-0 bg-[#2a352f]/45"
        onClick={onCancel}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className="relative w-full max-w-md rounded-2xl border border-[#dce2da] bg-white p-6 shadow-lg"
      >
        <h2 id={titleId} className="text-lg font-semibold text-[#354a43]">
          {title}
        </h2>
        <div id={descId} className="mt-3 space-y-2 text-sm leading-relaxed text-[#65756a]">
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={isPending} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            className="border-[#e8bcbc] text-[#c45c5c] hover:bg-[#fff5f5]"
            onClick={onConfirm}
          >
            {isPending ? "削除中…" : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
