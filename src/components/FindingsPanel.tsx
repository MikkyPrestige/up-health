import { StatusDot } from "./StatusDot";
import { truncateAddress } from "@/lib/format/address";
import type { RiskFlagResult } from "@/lib/risk/riskFlags";

// LUKSO's own checker, linked as a second opinion rather than a competitor:
// the chain is the authority, and a clean result here should be easy to cross-check.
const INCIDENT_CHECK_URL = "https://incident-check.lukso.tools/";

interface FindingsPanelProps {
  flags: RiskFlagResult[];
}

export function FindingsPanel({ flags }: FindingsPanelProps) {
  const triggered = flags
    .filter((flag) => flag.triggered)
    .sort((a, b) =>
      a.severity === b.severity ? 0 : a.severity === "critical" ? -1 : 1
    );

  const secondOpinion = (
    <p className="mt-3 text-base sm:text-sm text-paper-dim">
      Want a second opinion? LUKSO&apos;s own incident check also reads the
      chain directly.{" "}
      <a
        href={INCIDENT_CHECK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="text-paper underline decoration-hairline underline-offset-4 hover:text-vital"
      >
        Open LUKSO incident check ↗
      </a>
    </p>
  );

  if (triggered.length === 0) {
    return (
      <div className="overflow-hidden rounded-lg border border-hairline bg-gradient-to-b from-panel to-panel-raised/40">
        <span className="block h-[3px] w-full bg-vital" aria-hidden="true" />
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <StatusDot tone="clear" />
            <p className="text-base sm:text-sm font-semibold text-paper">
              Nothing stands out
            </p>
          </div>
          <p className="mt-1 text-base sm:text-sm text-paper-dim">
            None of the checks UP Health runs found anything to look at. That
            doesn&apos;t guarantee a profile is safe; it only covers what the
            checks look for.
          </p>
          {secondOpinion}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {triggered.map((flag) => {
        const isCritical = flag.severity === "critical";
        return (
          <div
            key={flag.id}
            className="overflow-hidden rounded-lg border border-hairline bg-gradient-to-b from-panel to-panel-raised/40"
          >
            <span
              className={`block h-[3px] w-full ${
                isCritical ? "bg-coral" : "bg-signal"
              }`}
              aria-hidden="true"
            />
            <div className="px-5 py-4">
              <div className="flex items-center gap-3">
                <StatusDot tone={isCritical ? "critical" : "flagged"} />
                <p className="text-base sm:text-sm font-semibold text-paper">
                  {flag.title}
                </p>
              </div>
              <p className="mt-3 text-base sm:text-sm text-paper-dim">
                <span className="font-medium text-paper">Why it matters:</span>{" "}
                {flag.explanation}
              </p>
              {flag.affectedControllers &&
                flag.affectedControllers.length > 0 && (
                  <p className="mt-2 font-mono text-sm sm:text-xs text-paper-dim/80">
                    Affects:{" "}
                    {flag.affectedControllers.map(truncateAddress).join(", ")}
                  </p>
                )}
              {flag.nextStep && (
                <p className="mt-2 text-base sm:text-sm text-paper">
                  <span className="text-signal">What to do:</span>{" "}
                  {flag.nextStep}{" "}
                  {flag.nextStepUrl && (
                    <a
                      href={flag.nextStepUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-hairline underline-offset-4 hover:text-vital"
                    >
                      {flag.nextStepLabel ?? "Open permission manager"} ↗
                    </a>
                  )}
                </p>
              )}
              {/* The trade-off half stays one tap away so several findings
                  don't push the controller list off a phone screen. What to
                  do stays visible because it can carry safety warnings. */}
              {(flag.whyKeep || flag.whatCouldStop) && (
                <details className="group mt-3 border-t border-hairline pt-1">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-base sm:text-sm text-vital [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform group-open:rotate-90"
                    >
                      ›
                    </span>
                    More detail
                  </summary>
                  {flag.whyKeep && (
                    <p className="mt-1 text-base sm:text-sm text-paper-dim">
                      <span className="font-medium text-paper">
                        Why you might keep it:
                      </span>{" "}
                      {flag.whyKeep}
                    </p>
                  )}
                  {flag.whatCouldStop && (
                    <p className="mt-2 text-base sm:text-sm text-paper-dim">
                      <span className="font-medium text-paper">
                        What could stop working:
                      </span>{" "}
                      {flag.whatCouldStop}
                    </p>
                  )}
                </details>
              )}
            </div>
          </div>
        );
      })}
      {secondOpinion}
    </div>
  );
}
