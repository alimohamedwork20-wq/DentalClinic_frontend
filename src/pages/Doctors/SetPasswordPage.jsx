import { useState } from "react";
import { KeyRound, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthService } from "@/services/AuthService";
import { useLocalization } from "@/context/LocalizationContext";

export default function SetPasswordPage({ userId, resetToken }) {
  const { localize, direction } = useLocalization("Doctors");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error(localize("كلمتا المرور غير متطابقتين"));
      return;
    }
    setLoading(true);
    try {
      await AuthService.resetPassword({ userId, resetToken, password });
      setCompleted(true);
      toast.success(localize("تم تعيين كلمة المرور بنجاح"));
    } catch (error) {
      toast.error(error?.message || localize("الرابط غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا من إدارة العيادة."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10" dir={direction}>
      <section className="w-full max-w-md space-y-6 rounded-2xl border bg-card p-7 shadow-lg">
        <div className="text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            {completed ? <CheckCircle2 className="h-7 w-7" /> : <KeyRound className="h-7 w-7" />}
          </span>
          <h1 className="text-2xl font-bold">{localize(completed ? "تم تعيين كلمة المرور" : "تعيين كلمة المرور")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{localize(completed ? "يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة." : "أنشئ كلمة مرور لحسابك في العيادة.")}</p>
        </div>
        {completed ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-center text-sm">{localize("تم حفظ كلمة المرور بنجاح. يمكنك إغلاق هذه الصفحة.")}</div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-medium">{localize("كلمة المرور الجديدة")}
              <Input type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">{localize("تأكيد كلمة المرور")}
              <Input type="password" autoComplete="new-password" minLength={6} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </label>
            <Button type="submit" className="w-full" disabled={loading}>{loading ? localize("جارٍ تعيين كلمة المرور...") : localize("تعيين كلمة المرور")}</Button>
          </form>
        )}
      </section>
    </main>
  );
}
