"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  className,
  showCloseButton = true,
}: ModalProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleClose() {
    onClose();
  }

  function handleCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onCancel={handleCancel}
      className={cn(
        "fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg",
        "rounded-card border border-border bg-surface p-0 text-foreground",
        "shadow-xl backdrop:bg-black/50 backdrop:backdrop-blur-sm",
        "open:animate-in open:fade-in open:zoom-in-95",
        className,
      )}
      aria-labelledby={title ? "modal-title" : undefined}
      aria-describedby={description ? "modal-description" : undefined}
    >
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div className="space-y-1">
          {title && (
            <h2 id="modal-title" className="text-lg font-semibold">
              {title}
            </h2>
          )}
          {description && (
            <p id="modal-description" className="text-sm text-muted">
              {description}
            </p>
          )}
        </div>

        {showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-2 text-muted transition-colors hover:bg-gray-100 hover:text-foreground"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <div className="p-5">{children}</div>
    </dialog>
  );
}
