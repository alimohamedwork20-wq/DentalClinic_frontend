import { useState } from "react";
import { ArrowRight, CheckCircle2, KeyRound, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigation } from "@/context/NavigationContext";
import { useLocalization } from "@/context/LocalizationContext";
import { toast } from "sonner";
import { PatientService } from "@/services/PatientService";

const inputClass = "h-12 rounded-xl border-slate-200 bg-slate-50 text-left tracking-wide focus-visible:bg-white";

export default function PatientPinPage() {
  const { navigate } = useNavigation();
  const { direction } = useLocalization();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const normalizedPhone = phone.trim();
    const normalizedPin = pin.trim();
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!normalizedPhone || !normalizedPin) {
      toast.error("أدخل رقم الهاتف ورمز PIN أولًا.");
      return;
    }
    if (!uuidPattern.test(normalizedPin)) {
      toast.error("رمز PIN يجب أن يكون UUID صحيحًا.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await PatientService.registerFromPin(normalizedPin, normalizedPhone);
      const code = result?.code ?? result?.Code;
      const patientId = result?.patientId ?? result?.PatientId;

      if (!code || !patientId) {
        throw new Error("استجابة التحقق غير مكتملة. لم يتم استلام كود التحقق أو معرف المريض.");
      }

      localStorage.setItem("patient-registration-code", code);
      localStorage.setItem("patient-registration-id", patientId);
      toast.success("تم التحقق من رمز PIN. أكمل إنشاء حسابك.");
      navigate("auth", { mode: "alreadyHavePatient" });
    } catch (error) {
      toast.error(error?.message || "تعذر التحقق من بيانات PIN.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main dir={direction} className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#8bd2f4,#eaf4ff)] px-4 py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:min-h-[620px] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 to-sky-400 p-10 text-white lg:flex">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border border-white/20" />
          <div className="absolute -left-12 -top-12 h-56 w-56 rounded-full border border-white/20" />
          <div className="relative flex items-center gap-3 text-xl font-bold"><span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15"><Sparkles /></span> عيادة الابتسامة</div>
          <div className="relative space-y-5 text-center">
            <div className="mx-auto grid h-56 w-56 place-items-center rounded-full bg-white/15"><ShieldCheck className="h-28 w-28 stroke-[1.3]" /></div>
            <h1 className="text-3xl font-bold">ملفك الطبي في أمان</h1>
            <p className="leading-8 text-blue-50">استخدم رقم الهاتف ورمز PIN المقدم لك لتفعيل حسابك وربط بياناتك الطبية.</p>
          </div>
          <div className="relative flex items-center justify-center gap-2 text-sm text-blue-50"><CheckCircle2 size={17} /> خطوة تحقق واحدة للمتابعة</div>
        </section>
        <section className="flex min-w-0 flex-col justify-center px-5 py-8 sm:px-10 lg:px-14">
          <div className="mb-7 flex items-center gap-3 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white"><Sparkles /></span><span className="text-lg font-bold text-slate-900">عيادة الابتسامة</span></div>
          <button type="button" onClick={() => navigate("auth")} className="mb-7 flex items-center gap-2 self-start text-sm font-semibold text-blue-600 hover:underline"><ArrowRight size={17} /> رجوع لتسجيل الدخول</button>
          <div className="mb-7">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><KeyRound /></div>
            <h2 className="text-2xl font-bold text-slate-900">تفعيل حساب المريض</h2>
            <p className="mt-2 text-sm leading-7 text-slate-500">لو العيادة أنشأت لك ملفًا طبيًا بالفعل، أدخل رقم الهاتف ورمز PIN الموجود معك للمتابعة وإنشاء حسابك.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2"><Label htmlFor="patient-phone" className="text-xs font-semibold text-slate-600">رقم الهاتف المسجل لدى العيادة</Label><div className="relative"><Phone className="absolute right-3 top-3.5 h-4 w-4 text-slate-400" /><Input id="patient-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01xxxxxxxxx" value={phone} onChange={(event) => setPhone(event.target.value)} className={inputClass + " pr-10"} /></div></div>
            <div className="space-y-2"><Label htmlFor="patient-pin" className="text-xs font-semibold text-slate-600">رمز PIN</Label><div className="relative"><KeyRound className="absolute right-3 top-3.5 h-4 w-4 text-slate-400" /><Input id="patient-pin" type="text" inputMode="text" autoComplete="off" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" value={pin} onChange={(event) => setPin(event.target.value.trim())} className={inputClass + " pr-10"} /></div><p className="text-xs leading-6 text-slate-400">تأكد من إدخال الرمز المرتبط بنفس رقم الهاتف.</p></div>
            <Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-blue-600 text-base hover:bg-blue-700">{submitting ? "جارٍ التحقق..." : "التحقق والمتابعة"}</Button>
          </form>
          <div className="mt-7 rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm leading-6 text-slate-600"><p className="font-semibold text-slate-800">ليس لديك ملف طبي حتى الآن؟</p><p className="mt-1">يمكنك إنشاء حساب مريض جديد من صفحة التسجيل.</p><button type="button" onClick={() => navigate("auth")} className="mt-2 font-semibold text-blue-600 hover:underline">العودة واختيار مريض جديد</button></div>
        </section>
      </div>
    </main>
  );
}