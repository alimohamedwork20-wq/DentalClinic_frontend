import { useState } from "react";
import { Check, Copy, Link2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

type Props = { link: string; onClose: () => void };

export function ResetPasswordLinkDialog({ link, onClose }: Props) {
  const { t, dir } = useI18n();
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
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" dir={dir} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="reset-link-title" className="w-full max-w-xl space-y-5 rounded-2xl border bg-card p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Link2 className="h-5 w-5" /></span>
            <div>
              <h2 id="reset-link-title" className="text-lg font-bold">{t("Doctors:Texts:PasswordSetLink", "رابط تعيين كلمة المرور", "Password setup link")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t("Doctors:Texts:DoctorAccountCreatedShareTheLinkWithThemSoTheyCanSetTheirPassword", "تم إنشاء حساب الطبيب. شارك معه الرابط ليتمكن من تعيين كلمة المرور.", "Doctor account created. Share this link so they can set their password.")}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label={t("Doctors:Texts:Close", "إغلاق", "Close")} className="rounded-md p-1 hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>
        <div className="rounded-xl border bg-muted/40 p-3"><p className="break-all text-sm leading-6" dir="ltr">{link}</p></div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={onClose}>{t("Doctors:Texts:Close", "إغلاق", "Close")}</Button>
          <Button type="button" onClick={copyLink}><Copy className="ms-2 h-4 w-4" />{copied ? <><Check className="ms-2 h-4 w-4" />{t("Doctors:Texts:Copied", "تم النسخ", "Copied")}</> : t("Doctors:Texts:CopyLink", "نسخ الرابط", "Copy link")}</Button>
        </div>
        <p className="text-xs text-muted-foreground">{t("Doctors:Texts:KeepTheLinkAndShareItSafelyWithTheDoctorDoNotShareItInPublicPlaces", "احتفظ بالرابط وشاركه مع الطبيب بشكل آمن.", "Keep the link and share it securely with the doctor.")}</p>
      </div>
    </div>
  );
}
