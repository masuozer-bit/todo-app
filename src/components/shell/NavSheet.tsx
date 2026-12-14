"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useI18n } from "@/components/I18nProvider";
import { useSheetDrag } from "@/hooks/useSheetDrag";

/**
 * The phone gets the same navigation as the desktop, in a sheet that comes
 * up from the bottom, where the "More" button that opens it sits. Nothing
 * about the navigation itself changes. Pull it down, tap the backdrop or
 * press Esc to close it.
 */
export default function NavSheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useSheetDrag(panelRef, onClose);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) panelRef.current?.focus({ preventScroll: true });
  }, [open]);

  if (!open) return null;

  return (
    <div className="md:hidden">
      <div className="sheet-backdrop" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("Menu")}
        tabIndex={-1}
        className="sheet nav-sheet"
      >
        <div className="sheet-grabber" aria-hidden="true" {...drag} />
        {children}
      </div>
    </div>
  );
}
