"use client";

import { useEffect } from "react";

/**
 * Discourages casual copying of the templates: no browser right-click menu, image dragging, or
 * shortcuts for saving, viewing source and developer tools. A deterrent only. Browsers must
 * receive a page to show it, so nothing here can stop someone determined.
 */
export function CopyGuard() {
  useEffect(() => {
    const stop = (event: Event) => event.preventDefault();
    const keys = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const command = event.ctrlKey || event.metaKey;
      const tools = command && (event.shiftKey || event.altKey) && "ijck".includes(key);
      if (key === "f12" || tools || (command && (key === "u" || key === "s"))) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("contextmenu", stop);
    document.addEventListener("dragstart", stop);
    document.addEventListener("keydown", keys, true);
    return () => {
      document.removeEventListener("contextmenu", stop);
      document.removeEventListener("dragstart", stop);
      document.removeEventListener("keydown", keys, true);
    };
  }, []);

  return null;
}
