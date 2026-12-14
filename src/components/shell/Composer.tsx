"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useI18n } from "@/components/I18nProvider";
import { useSheetDrag } from "@/hooks/useSheetDrag";

/**
 * The phone's way to add a task: a sheet docked on top of the keyboard,
 * opened by the plus in the bottom navigation. It stays mounted while
 * closed, parked below the screen, because iOS only raises the keyboard for
 * a field that is focused inside the tap itself; the plus focuses the field
 * first and opens the sheet second. A tap on the backdrop, pulling the
 * grabber down or Esc closes it, and whatever was typed stays for next time.
 */
export default function Composer({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const drag = useSheetDrag(ref, onClose);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div className="md:hidden">
      {open && <div className="composer-backdrop" onClick={onClose} aria-hidden="true" />}
      <div
        ref={ref}
        className="composer"
        data-open={open ? "true" : "false"}
        role="dialog"
        aria-modal={open ? "true" : undefined}
        aria-hidden={open ? undefined : "true"}
        aria-label={t("New task")}
      >
        <div className="sheet-grabber" aria-hidden="true" {...drag} />
        {children}
      </div>
    </div>
  );
}
