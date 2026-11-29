"use client";

import { useState } from "react";
import { Radio } from "lucide-react";
import { VitalsRule } from "./VitalsRule";
import { ControllerRow } from "./ControllerRow";
import { FindingsPanel } from "./FindingsPanel";
import { ControllerDetailModal } from "./ControllerDetailModal";
import { truncateAddress } from "@/lib/format/address";
import type { ProfileReport } from "@/hooks/useProfileReport";

interface ProfileReportViewProps {
  report: ProfileReport;
  hasConnectedWallet: boolean;
  onGoToMyProfile: () => void;
}

export function ProfileReportView({
  report,
  hasConnectedWallet,
  onGoToMyProfile,
}: ProfileReportViewProps) {
  const [expandedAddress, setExpandedAddress] = useState<string | null>(null);

  const flaggedAddresses = new Set(
    report.flags
      .filter((flag) => flag.triggered)
      .flatMap((flag) => flag.affectedControllers ?? [])
      .map((address) => address.toLowerCase())
  );

  const [avatarFailed, setAvatarFailed] = useState(false);

  const expandedController = report.controllers.find(
    (controller) => controller.address === expandedAddress
  );

  return (
    <div className="hero-enter w-full">
      <div className="mx-auto max-w-2xl">
        {hasConnectedWallet && (
          <div className="mb-4 flex items-center gap-3 text-base sm:text-sm">
            <span
              className={report.isVerifiedOwner ? "text-vital" : "text-paper-dim"}
            >
              {report.isVerifiedOwner
                ? "Viewing your profile"
                : "Viewing another profile"}
            </span>
            {!report.isVerifiedOwner && (
              <button
                type="button"
                onClick={onGoToMyProfile}
                className="text-paper-dim underline decoration-hairline underline-offset-4 transition hover:text-paper"
              >
                Back to my profile
              </button>
            )}
          </div>
        )}

        <div className="flex items-center gap-4">
          {report.metadata.avatarUrl && !avatarFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={report.metadata.avatarUrl}
              alt=""
              onError={() => setAvatarFailed(true)}
              className="h-12 w-12 rounded-full border border-hairline object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-panel-raised font-mono text-base sm:text-sm text-paper-dim">
              {(report.metadata.name ?? report.address).slice(0, 2)}
            </div>
          )}
          <div>
            <p className="font-sans text-lg font-semibold text-paper">
              {report.metadata.name ?? truncateAddress(report.address)}
            </p>
            <p className="font-mono text-sm sm:text-xs text-paper-dim">
              {report.kind === "vault" ? "Vault" : "Universal Profile"} ·{" "}
              {truncateAddress(report.address)}
            </p>
          </div>
        </div>

        <p className="mt-6 text-lg text-paper">{report.summary}</p>

        {/* Public fact (Proposal 4.2): whether automatic reaction code is
            configured, shown to everyone regardless of ownership. This is
            deliberately just the fact - whether it's flagged as suspicious
            is owner-only info surfaced separately in Findings below. */}
        <p className="mt-3 flex items-center gap-2 font-mono text-sm sm:text-xs text-paper-dim">
          <Radio size={13} strokeWidth={2} />
          {report.delegateAddress
            ? `Automatic reaction code configured · ${truncateAddress(
                report.delegateAddress
              )}`
            : "No automatic reaction code configured"}
        </p>

        <VitalsRule className="mt-6" />

        {report.isVerifiedOwner && (
          <div className="mt-6">
            <h2 className="font-mono text-sm sm:text-xs uppercase tracking-[0.2em] text-paper-dim">
              Findings
            </h2>
            <div className="mt-3">
              <FindingsPanel flags={report.flags} />
            </div>
          </div>
        )}
      </div>

      <div className="mt-8">
        <h2 className="font-mono text-sm sm:text-xs uppercase tracking-[0.2em] text-paper-dim">
          Controllers ({report.controllers.length})
        </h2>
        {report.blankEntryCount > 0 && (
          // Public and deliberately not a finding: blank slots carry no
          // access and don't count toward "needs your attention". It's a
          // heads-up because tools that read the list naively can fail on it
          // (this one did, until it learned to skip them).
          <p className="mt-3 text-base sm:text-sm text-paper-dim">
            This profile&apos;s controller list also has{" "}
            {report.blankEntryCount} blank{" "}
            {report.blankEntryCount === 1 ? "entry" : "entries"}. They
            don&apos;t give anyone access and don&apos;t affect your funds,
            but some tools have trouble reading a list with blanks in it. If
            an app or an import fails on this profile, this is one thing to
            look at.
          </p>
        )}
        {report.controllers.length === 0 ? (
          <p className="mt-3 text-base sm:text-sm text-paper-dim">
            {report.isVerifiedOwner
              ? "No controllers to show - see the finding above."
              : "No controllers found on this profile."}
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {report.controllers.map((controller) => (
              <ControllerRow
                key={controller.address}
                controller={controller}
                isFlagged={flaggedAddresses.has(
                  controller.address.toLowerCase()
                )}
                onExpand={() => setExpandedAddress(controller.address)}
                showStaleness={report.isVerifiedOwner}
              />
            ))}
          </div>
        )}
      </div>

      {expandedController && (
        <ControllerDetailModal
          controller={expandedController}
          onClose={() => setExpandedAddress(null)}
          showStaleness={report.isVerifiedOwner}
          isFlagged={flaggedAddresses.has(
            expandedController.address.toLowerCase()
          )}
        />
      )}
    </div>
  );
}
