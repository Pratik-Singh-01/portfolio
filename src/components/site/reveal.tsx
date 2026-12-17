import type { CSSProperties, ReactNode } from "react";

/**
 * Fades and slides up once when scrolled into view. Server-rendered: the CSS lives in
 * globals.css and a single RevealObserver (in the site frame) flips data-shown.
 * Only use below the fold. When animations are off in admin, the frame's
 * data-animations="off" keeps these visible.
 */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <div data-reveal className={className} style={delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined}>
      {children}
    </div>
  );
}
