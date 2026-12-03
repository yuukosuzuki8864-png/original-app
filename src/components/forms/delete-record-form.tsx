"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function useConfirmDelete(action: () => Promise<void>, confirmMessage: string) {
  const [isPending, startTransition] = useTransition();

  const requestDelete = () => {
    if (!window.confirm(confirmMessage)) {
      return;
    }
    startTransition(() => {
      void action();
    });
  };

  return { isPending, requestDelete };
}

export function DeleteRecordForm({
  action,
  label = "削除",
  confirmMessage = defaultConfirmMessage,
}: {
  action: () => Promise<void>;
  label?: string;
  confirmMessage?: string;
}) {
  const { isPending, requestDelete } = useConfirmDelete(action, confirmMessage);

  return (
    <div className="mt-3 flex justify-end border-t border-[#eceeed] pt-4">
      <Button
        type="button"
        variant="outline"
        disabled={isPending}
        className="border-[#e8bcbc] text-[#c45c5c] hover:bg-[#fff5f5]"
        onClick={requestDelete}
      >
        {isPending ? "削除中…" : label}
      </Button>
    </div>
  );
}

const defaultConfirmMessage =
  "本当に削除してよろしいですか？\nこの操作は取り消せません。";

export function DeleteRecordButton({
  action,
  label = "削除",
  confirmMessage = defaultConfirmMessage,
}: {
  action: () => Promise<void>;
  label?: string;
  confirmMessage?: string;
}) {
  const { isPending, requestDelete } = useConfirmDelete(action, confirmMessage);

  return (
    <button
      type="button"
      disabled={isPending}
      className="inline-flex items-center gap-1 text-sm text-[#c45c5c] hover:underline disabled:opacity-50"
      onClick={requestDelete}
    >
      <Trash2 className="h-4 w-4" />
      {isPending ? "削除中…" : label}
    </button>
  );
}