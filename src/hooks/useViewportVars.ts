"use client";

import { useEffect } from "react";

/**
 * Publishes the on-screen keyboard as CSS variables on <html>, so anything
 * pinned to the bottom of the screen can sit on top of the keyboard:
 *
 *   --kb       height of the screen the keyboard covers (0px when closed)
 *   --vvh      height of what is still visible
 *   --kb-safe  0px while the keyboard is open, so sheets drop the home-bar
 *              padding the keyboard already covers; unset otherwise
 *
 * iOS never shrinks the layout viewport for the keyboard, only the visual
 * viewport, and fixed elements stay attached to the layout viewport. The
 * difference between the two is exactly what the keyboard hides.
 */
export function useViewportVars() {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;
    let frame = 0;

    function update() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!vv) return;
        const hidden = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
        const keyboardOpen = window.innerHeight - vv.height > 120;
        // Small differences are browser chrome, not a keyboard
        root.style.setProperty("--kb", `${hidden > 40 ? hidden : 0}px`);
        root.style.setProperty("--vvh", `${Math.round(vv.height)}px`);
        if (keyboardOpen) root.style.setProperty("--kb-safe", "0px");
        else root.style.removeProperty("--kb-safe");
      });
    }

    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.style.removeProperty("--kb");
      root.style.removeProperty("--vvh");
      root.style.removeProperty("--kb-safe");
    };
  }, []);
}
