type BrandPanelProps = {
  /**
   * Small kicker text rendered above the headline.
   */
  kicker?: string;
  /**
   * Main headline.
   */
  headline: string;
  /**
   * Subhead paragraph.
   */
  subhead: string;
  /**
   * Optional list of benefit bullets rendered below the headline.
   */
  bullets?: ReadonlyArray<string>;
};

/**
 * BrandPanel — content for the left-side marketing pane on auth pages.
 * Lives in `AuthShell`. Styling expects to render against the dark
 * gradient backdrop.
 */
export function BrandPanel({
  kicker,
  headline,
  subhead,
  bullets,
}: BrandPanelProps) {
  return (
    <div className="text-white">
      {kicker && (
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {kicker}
        </span>
      )}
      <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
        {headline}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-white/80">{subhead}</p>

      {bullets && bullets.length > 0 && (
        <ul className="mt-8 space-y-3">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3 w-3 text-white"
                >
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </span>
              <span className="text-sm text-white/85">{bullet}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
