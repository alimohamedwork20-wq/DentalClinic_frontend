import { useState } from "react";
import { Check, Copy, Link2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalization } from "@/context/LocalizationContext";

export default function ResetPasswordLinkDialog({ link, onClose }) {
  const { localize, direction } = useLocalization("Doctors");
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      const input = document.createElement("textarea");
      input.value = link;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      const success = document.execCommand("copy");
      document.body.removeChild(input);
      if (success) setCopied(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" dir={direction} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="reset-link-title" className="w-full max-w-xl space-y-5 rounded-2xl border bg-card p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Link2 className="h-5 w-5" /></span>
            <div>
              <h2 id="reset-link-title" className="text-lg font-bold">{localize("Doctors:Texts:PasswordSetLink")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{localize("Doctors:Texts:DoctorAccountCreatedShareTheLinkWithThemSoTheyCanSetTheirPassword")}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={localize("Doctors:Texts:Close")} className="rounded-md p-1 hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>
        <div className="rounded-xl border bg-muted/40 p-3">
          <p className="break-all text-sm leading-6" dir="ltr">{link}</p>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>{localize("Doctors:Texts:Close")}</Button>
          <Button type="button" onClick={copyLink}><Copy className="ml-2 h-4 w-4" />{copied ? <><Check className="ml-2 h-4 w-4" />{localize("Doctors:Texts:Copied")}</> : localize("Doctors:Texts:CopyLink")}</Button>
        </div>
        <p className="text-xs text-muted-foreground">{localize("Doctors:Texts:KeepTheLinkAndShareItSafelyWithTheDoctorDoNotShareItInPublicPlaces")}</p>
      </div>
    </div>
  );
}
