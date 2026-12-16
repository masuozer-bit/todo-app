"use client";

import { useCallback, useRef, type RefObject } from "react";

const CLOSE_DISTANCE = 90; // px pulled down that always closes
const FLICK_SPEED = 0.6; // px per ms that closes even after a short pull

/**
 * Pull a bottom sheet down to close it. Spread the returned handlers on the
 * grabber (or any strip that should drag the sheet); the sheet itself is the
 * element in `sheetRef`, moved directly so dragging never re-renders React.
 * A tap without movement calls `onTap` when one is given.
 */
export function useSheetDrag(
  sheetRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  onTap?: () => void
) {
  const start = useRef<{ y: number; t: number; id: number } | null>(null);
  const pulled = useRef(0);
  const tapped = useRef(false);

  const settle = useCallback(
    (close: boolean) => {
      const el = sheetRef.current;
      if (!el) {
        if (close) onClose();
        return;
      }
      el.style.transition = "transform 180ms cubic-bezier(0.2, 0, 0, 1)";
      if (close) {
        el.style.transform = "translateY(100%)";
        window.setTimeout(() => {
          onClose();
          // The element may stay mounted (hidden); leave it ready for next time
          el.style.transition = "";
          el.style.transform = "";
        }, 170);
      } else {
        el.style.transform = "";
        window.setTimeout(() => { el.style.transition = ""; }, 190);
      }
    },
    [onClose, sheetRef]
  );

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    start.current = { y: e.clientY, t: performance.now(), id: e.pointerId };
    tapped.current = false;
    pulled.current = 0;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
    const el = sheetRef.current;
    if (el) el.style.transition = "none";
  }, [sheetRef]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (!start.current || start.current.id !== e.pointerId) return;
    pulled.current = Math.max(0, e.clientY - start.current.y);
    const el = sheetRef.current;
    if (el) el.style.transform = pulled.current ? `translateY(${pulled.current}px)` : "";
  }, [sheetRef]);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    start.current = null;
    const dt = Math.max(performance.now() - s.t, 1);
    const distance = pulled.current;
    if (distance < 4 && dt < 400 && onTap) {
      settle(false);
      tapped.current = true;
      return;
    }
    settle(distance > CLOSE_DISTANCE || (distance > 24 && distance / dt > FLICK_SPEED));
  }, [onTap, settle]);

  const onPointerCancel = useCallback(() => {
    if (!start.current) return;
    start.current = null;
    settle(false);
  }, [settle]);

  // Keep the grabber under the finger until Safari dispatches the click.
  const onClick = onTap ? (e: React.MouseEvent) => {
    if (tapped.current || e.detail === 0) onTap();
    tapped.current = false;
  } : undefined;

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onClick };
}
