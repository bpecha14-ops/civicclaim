/**
 * Studio icon set — the marks the approved concept draws inline. Each is
 * decorative (aria-hidden); the control it sits in carries the label.
 */

export function ScaleMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" fill="none">
      <path d="M20 7v26M5 12l30-3M13 33h14" stroke="currentColor" strokeLinecap="round" strokeWidth="3.5" />
      <path d="m3 23 5.5-11L14 23m12-2 5.5-11L37 21" stroke="currentColor" strokeLinejoin="round" strokeWidth="2.1" />
      <path d="M1 22h15c-.8 8-14 8-15 0M24 20h15c-.8 8-14 8-15 0" fill="currentColor" />
      <circle cx="20" cy="5.6" r="3.5" fill="#ff6938" />
    </svg>
  );
}

export function PauseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path d="M8 5v14M16 5v14" strokeWidth="4" stroke="currentColor" />
    </svg>
  );
}

export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="m7 4 13 8-13 8z" fill="currentColor" />
    </svg>
  );
}

export function CatalogIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path d="M3 4h6v6H3zM14 4h6v6h-6zM3 15h6v6H3zM14 15h6v6h-6z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  );
}

export function MenuIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path d="M2 8h20M2 16h20" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/** The four trust-bar marks, in display order. */
export function TrustIcon({ index, className }: { index: number; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {index === 0 && <path d="m3 8 9-5 9 5-9 5zM4 12l8 4.5 8-4.5m-16 4 8 4.5 8-4.5" />}
      {index === 1 && (
        <>
          <rect x="5" y="10" width="14" height="11" rx="2" />
          <path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" />
        </>
      )}
      {index === 2 && (
        <>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M2 9h20m-16-2.5h.1m2.5 0h.1m.3 7 2 2 4-4" />
        </>
      )}
      {index === 3 && <path d="M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14" />}
    </svg>
  );
}
