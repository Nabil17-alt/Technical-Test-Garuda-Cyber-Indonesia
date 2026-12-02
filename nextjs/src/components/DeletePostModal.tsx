"use client";

import { AlertTriangle } from "lucide-react";
import { useGlobalLoadingSync } from "@/hooks/useGlobalLoadingSync";

interface DeletePostModalProps {
  isOpen: boolean;
  postTitle: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeletePostModal({
  isOpen,
  postTitle,
  isDeleting,
  onCancel,
  onConfirm,
}: DeletePostModalProps) {
  useGlobalLoadingSync("post-delete", isDeleting, "Menghapus post...");

  if (!isOpen) return null;

  return (
    <dialog className="modal modal-open" open>
      <div className="modal-box">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-error/15 text-error">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Hapus Post?</h3>
            <p className="mt-1 text-sm text-base-content/75">
              Anda yakin ingin menghapus post{" "}
              <span className="font-semibold text-base-content">
                &ldquo;{postTitle}&rdquo;
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>
        </div>

        <div className="modal-action">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn btn-error"
            onClick={onConfirm}
            disabled={isDeleting}
          >
            {isDeleting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={onCancel} disabled={isDeleting}>
          close
        </button>
      </form>
    </dialog>
  );
}
