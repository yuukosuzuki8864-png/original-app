"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { DeleteRecordButton } from "@/components/forms/delete-record-form";

type TransactionRowActionsProps = {
  editHref: string;
  deleteAction: () => Promise<void>;
  deleteConfirmMessage?: string;
};

export function TransactionRowActions({
  editHref,
  deleteAction,
  deleteConfirmMessage,
}: TransactionRowActionsProps) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href={editHref}
        className="inline-flex items-center gap-1 text-sm text-[#426c4c] hover:underline"
      >
        <Pencil className="h-4 w-4" />
        編集
      </Link>
      <DeleteRecordButton
        action={deleteAction}
        confirmMessage={deleteConfirmMessage}
      />
    </div>
  );
}