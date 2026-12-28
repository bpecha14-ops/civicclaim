"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";

interface ClaimDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  context?: string;
  source: string;
}

/**
 * "Claim" on a scanner or settlement match. It used to be an email lead
 * form ("we prepare the paperwork, you pay a success fee"). CivicClaim
 * files nothing and charges nothing: the dialog now shows the free,
 * official route — the administrator or agency linked on the match — and
 * takes no email, no company and no request.
 */
export function ClaimDialog({ open, onOpenChange, context, source }: ClaimDialogProps) {
  const { t, tArr } = useI18n();
  const nextSteps = tArr<string>("claim.nextSteps");

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className="sm:max-w-md" data-testid="claim-dialog">
        <DialogHeader>
          <DialogTitle>{t("claim.title")}</DialogTitle>
          <DialogDescription>
            {context
              ? t("claim.descriptionContext", { context })
              : t("claim.descriptionDefault")}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border border-emerald-400/25 bg-emerald-400/[0.07] p-4 text-sm text-emerald-200/90">
          <p className="font-medium text-emerald-300">{t("claim.nextStepsTitle")}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            {nextSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">{t("claim.footerNote")}</p>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("claim.close")}
            <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </DialogFooter>
        {/* The origin of the dialog is kept for the caller only; it is never sent anywhere. */}
        <span hidden data-claim-source={source} />
      </DialogContent>
    </Dialog>
  );
}
