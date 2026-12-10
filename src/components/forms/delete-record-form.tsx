"use client";

import { useCallback, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/forms/confirm-delete-dialog";
import { Button } from "@/components/ui/button";

const defaultConfirmMessage = "本当に削除してよろしいですか？\nこの操作は取り消せません。";

function useConfirmDelete(action: () => Promise<void>, confirmMessage: string) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const requestDelete = useCallback(() => {
    setOpen(true);
  }, []);

  const cancel = useCallback(() => {
    if (isPending) {
      return;
    }
    setOpen(false);
  }, [isPending]);

  const confirm = useCallback(() => {
    startTransition(() => {
      void action().finally(() => {
        setOpen(false);
      });
    });
  }, [action]);

  const dialog = (
    <ConfirmDeleteDialog
      open={open}
      message={confirmMessage}
      isPending={isPending}
      onCancel={cancel}
      onConfirm={confirm}
    />
  );

  return { isPending, requestDelete, dialog };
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
  const { isPending, requestDelete, dialog } = useConfirmDelete(action, confirmMessage);

  return (
    <>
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
      {dialog}
    </>
  );
}

export function DeleteRecordButton({
  action,
  label = "削除",
  confirmMessage = defaultConfirmMessage,
}: {
  action: () => Promise<void>;
  label?: string;
  confirmMessage?: string;
}) {
  const { isPending, requestDelete, dialog } = useConfirmDelete(action, confirmMessage);

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        className="inline-flex items-center gap-1 text-sm text-[#c45c5c] hover:underline disabled:opacity-50"
        onClick={requestDelete}
      >
        <Trash2 className="h-4 w-4" />
        {isPending ? "削除中…" : label}
      </button>
      {dialog}
    </>
  );
}
