import type { MouseEvent } from 'react';

/**
 * Use on a real `<a href="/path">` so crawlers (and "open in new tab") get a genuine link,
 * while a normal left-click still runs the app's own navigation (transitions, state, etc.).
 * Modified clicks (ctrl/cmd/shift/alt, middle button) fall through to the browser.
 */
export const plainClick =
  (handler: (e: MouseEvent<HTMLElement>) => void) =>
  (e: MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    handler(e);
  };

/** Same, but also stops the click reaching a parent card's own onClick (prevents double navigation). */
export const plainClickStop =
  (handler: (e: MouseEvent<HTMLElement>) => void) =>
  (e: MouseEvent<HTMLElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      e.stopPropagation();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    handler(e);
  };
