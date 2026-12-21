/**
 * صفحة تسجيل الدخول — نفس تصميم المرجع (بطاقة مقسومة: رسم الطبيب + فورم الدخول).
 *
 * الاستخدام: ضع الملف مكان src/routes/auth.tsx (نفس المسار /auth) — مفيش أي
 * تعديل مطلوب في routeTree.gen.ts لأنه route موجود بالفعل.
 *
 * لو عايز المكوّن بس من غير الراوت: امسح تصدير Route واستورد AuthPage.
 *
 * ملاحظات:
 * - الأزرق هنا مكتوب صريح (#0a63f7) مش من توكنز الـ theme، عشان التصميم ما يغيّرش
 *   براند التطبيق (primary عندك أخضر مزرق). لو عايزه يبقى أزرق في كل الموقع،
 *   غيّر --primary في src/styles.css وخُد الـ classes دي.
 * - الصفحة RTL لأن __root.tsx بيحط dir="rtl" على <html>، فالبطاقة بتتقلب تلقائيًا:
 *   الرسم يمين والفورم شمال.
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Eye, EyeOff, Lock, Plus, Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";
import { AuthService } from "@/services/AuthService";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول | عيادة الابتسامة" },
      { name: "description", content: "سجّل دخولك لمتابعة مواعيدك وجلساتك في عيادة الابتسامة." },
      { property: "og:title", content: "تسجيل الدخول | عيادة الابتسامة" },
      { property: "og:description", content: "دخول المرضى إلى بوابة عيادة الابتسامة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

/* ---------------------------------- نجوم الزينة --------------------------------- */

function Spark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-16 -16 32 32" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth={3.2} strokeLinecap="round">
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <line key={deg} x1="0" y1="-13" x2="0" y2="13" transform={`rotate(${deg})`} />
        ))}
      </g>
    </svg>
  );
}

/* -------------------------------- رسم الطبيب -------------------------------- */

function DoctorIllustration() {
  return (
    <svg
      viewBox="14 40 372 390"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      {/* الرقبة */}
      <path d="M166 190 h68 v58 q-34 18 -68 0 Z" fill="#eab894" />
      <path d="M166 190 h68 v20 q-34 22 -68 0 Z" fill="#d99f77" />
      {/* البالطو */}
      <path
        d="M-6 430 C -6 330 40 272 108 250 L200 232 L292 250 C 360 272 406 330 406 430 Z"
        fill="#ffffff"
      />
      <path d="M-6 430 C -6 330 40 272 108 250 L111 261 C 56 284 24 344 24 430 Z" fill="#f5f8fc" />
      <path
        d="M406 430 C 406 330 360 272 292 250 L289 261 C 344 284 376 344 376 430 Z"
        fill="#f5f8fc"
      />
      {/* القميص */}
      <path d="M152 240 L200 356 L248 240 L266 250 L200 384 L134 250 Z" fill="#dbe8f7" />
      {/* الكرافة */}
      <path d="M200 250 L214 262 L206 320 L200 340 L194 320 L186 262 Z" fill="#1f3a5f" />
      <path d="M188 244 L212 244 L214 260 L186 260 Z" fill="#254a75" />
      {/* الجاكتات */}
      <path
        d="M152 240 L198 358 L178 366 L124 252 Z"
        fill="#ffffff"
        stroke="#e8edf4"
        strokeWidth={2}
      />
      <path
        d="M248 240 L202 358 L222 366 L276 252 Z"
        fill="#ffffff"
        stroke="#e8edf4"
        strokeWidth={2}
      />
      {/* السماعة */}
      <path
        d="M166 246 C 156 298 162 332 190 350"
        stroke="#39424e"
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M234 246 C 244 294 240 330 210 350"
        stroke="#39424e"
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M190 350 L210 364"
        stroke="#39424e"
        strokeWidth={8}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="214" cy="370" r="14" fill="#cfd6df" stroke="#39424e" strokeWidth={5} />
      <circle cx="214" cy="370" r="4" fill="#39424e" />
      {/* الأذن */}
      <ellipse cx="137" cy="158" rx="11" ry="16" fill="#f0c39f" />
      <ellipse cx="263" cy="158" rx="11" ry="16" fill="#f0c39f" />
      {/* الوجه */}
      <ellipse cx="200" cy="150" rx="64" ry="72" fill="#f7d2b0" />
      {/* اللحية */}
      <path
        d="M138 152 C 142 200 164 226 200 226 C 236 226 258 200 262 152 C 254 194 234 210 200 210 C 166 210 146 194 138 152 Z"
        fill="#d2d7dd"
      />
      {/* الشنب */}
      <path
        d="M176 186 C 185 179 195 179 200 184 C 205 179 215 179 224 186 C 214 191 207 191 200 189 C 193 191 186 191 176 186 Z"
        fill="#c6ccd3"
      />
      {/* الشعر */}
      <path
        d="M136 146 C 132 96 158 70 200 70 C 242 70 268 96 264 146 C 258 116 242 100 214 94 C 196 90 174 96 160 108 C 146 120 139 132 136 146 Z"
        fill="#c9ced6"
      />
      <path d="M148 120 C 160 104 178 96 198 96 C 182 100 166 110 156 126 Z" fill="#b9bfc8" />
      {/* النظارة */}
      <g fill="rgba(255,255,255,.42)" stroke="#2b3644" strokeWidth={4.2}>
        <rect x="152" y="136" width="44" height="32" rx="12" />
        <rect x="204" y="136" width="44" height="32" rx="12" />
      </g>
      <path
        d="M196 150 L204 150 M152 148 L137 145 M248 148 L263 145"
        stroke="#2b3644"
        strokeWidth={4}
        strokeLinecap="round"
      />
      {/* العين */}
      <circle cx="174" cy="152" r="4.6" fill="#2b3644" />
      <circle cx="226" cy="152" r="4.6" fill="#2b3644" />
      {/* الحواجب */}
      <path
        d="M158 128 Q 174 121 190 127 M210 127 Q 226 121 242 128"
        stroke="#aab1ba"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      {/* الأنف */}
      <path
        d="M200 158 L194 178 Q 200 183 207 178"
        stroke="#dda87f"
        strokeWidth={3.4}
        fill="none"
        strokeLinecap="round"
      />
      {/* الابتسامة */}
      <path d="M178 192 Q 200 212 222 192 Q 200 222 178 192 Z" fill="#8a5340" />
      <path d="M181 194 Q 200 204 219 194 Q 200 210 181 194 Z" fill="#ffffff" />
    </svg>
  );
}

/* ------------------------------- خطوط الخلفية ------------------------------- */

function DecorativeArcs() {
  return (
    <svg
      className="pointer-events-none absolute -top-12 -start-10 h-[200px] w-[240px] text-[#bed4f2] opacity-85 lg:-top-20 lg:-start-16 lg:h-[380px] lg:w-[460px] lg:opacity-100"
      viewBox="0 0 460 380"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.2" fill="none">
        {[120, 165, 210, 255, 300, 345, 390].map((r) => (
          <circle key={r} cx="58" cy="78" r={r} />
        ))}
      </g>
    </svg>
  );
}

/* --------------------------------- الصفحة --------------------------------- */

export function AuthPage() {
  const { lang, dir, t, toggle } = useI18n();
  const nav = useNavigate();
  const [tab, setTab] = useState("existing");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error(t("Auth:Validation:RequiredFields", "من فضلك أكمل الحقول المطلوبة", "Please complete all required fields"));
      return;
    }
    setSubmitting(true);
    try {
      const result = await AuthService.login(identifier.trim(), password, true);
      if (result?.result !== 1) {
        throw new Error(result?.description || t("Auth:Login:Error", "تعذر تسجيل الدخول. راجع بيانات الحساب.", "Unable to log in. Check your account details."));
      }
      toast.success(t("Auth:Login:Success", "تم تسجيل الدخول بنجاح", "Logged in successfully"));
      nav({ to: "/dashboard" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Auth:Login:UnexpectedError", "حدث خطأ أثناء تسجيل الدخول", "Login error occurred"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#86d1f5_0%,#9bd6f6_55%,#a4daf7_100%)] px-4 py-8 sm:px-5 sm:py-10">
      <div className="grid w-full max-w-[1180px] overflow-hidden rounded-[24px] bg-white shadow-[0_40px_80px_-34px_rgba(9,52,105,0.40),0_2px_8px_rgba(9,52,105,0.06)] sm:rounded-[30px] lg:min-h-[680px] lg:grid-cols-2">
        {/* ============ لوحة الرسم ============ */}
        <section className="relative flex flex-col overflow-hidden bg-[linear-gradient(202deg,#f9fbff_0%,#eaf3fe_46%,#d6e8fd_100%)] px-[22px] pt-7 sm:px-9 sm:pt-10 lg:px-[34px] lg:pt-[42px]">
          <DecorativeArcs />

          <h1 className="relative font-display text-[19px] font-bold leading-[1.36] tracking-[-0.3px] text-[#0b1727] sm:text-[22px] lg:text-[25px]">
            {t("Auth:Ui:Headline", "احمِ نفسك وعائلتك", "Protect yourself and your family")} <span aria-hidden="true">—</span>
            <Spark className="ms-1 inline-block h-[1.02em] w-[1.02em] -translate-y-[0.12em] text-[#1668f5]" />
            <br /> {t("Auth:Ui:Online", "مواعيد أونلاين بسهولة.", "Easy online booking.")}
          </h1>

          <Spark className="mt-2.5 ms-0.5 h-4 w-4 text-[#1668f5] lg:h-5 lg:w-5" />

          <div className="relative mt-3.5 h-[340px] w-full overflow-hidden rounded-[28px] bg-[#1a7bf7] lg:mt-3.5 lg:h-auto lg:min-h-[300px] lg:flex-1 lg:rounded-[40px]">
            <DoctorIllustration />

            <span className="absolute start-[5%] top-[61%] inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] font-semibold text-[#16233a] shadow-[0_6px_14px_-6px_rgba(8,38,80,0.35)] lg:gap-[7px] lg:px-[13px] lg:text-xs">
              <Syringe className="h-3.5 w-3.5 shrink-0 text-[#1668f5]" />
              {t("Auth:Ui:Patients", "١٢٬٠٠٠+ مريض", "12,000+ patients")}
            </span>

            <span className="absolute end-[3%] bottom-[10%] inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] font-semibold text-[#16233a] shadow-[0_6px_14px_-6px_rgba(8,38,80,0.35)] lg:gap-[7px] lg:px-[13px] lg:text-xs">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              {t("Auth:Ui:Satisfaction", "٩٨٪ رضا المرضى", "98% patient satisfaction")}
            </span>
          </div>
        </section>

        {/* ============ لوحة الفورم ============ */}
        <section className="flex flex-col px-[22px] pb-8 pt-7 sm:px-9 lg:px-[52px] lg:pb-11 lg:pt-9">
          <div className="mb-5 flex items-center gap-2.5 lg:mb-[26px]">
            <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] bg-[#1668f5]">
              <Plus className="h-[18px] w-[18px] text-white" strokeWidth={3.2} />
            </span>
            <span className="font-display text-lg font-bold tracking-[-0.2px] text-[#0b1727]">
              {t("Auth:Landing:ClinicName", "عيادة الابتسامة", "Smile Clinic")}
            </span>
            <button type="button" onClick={toggle} className="ms-auto text-sm font-semibold text-[#0a63f7]">{lang === "ar" ? "English" : "العربية"}</button>
          </div>

          <Tabs value={tab} onValueChange={setTab} dir={dir}>
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl bg-[#f1f2f4] p-1">
              <TabsTrigger
                value="new"
                className="rounded-[9px] py-2.5 text-[13.5px] font-medium text-[#8b929d] data-[state=active]:bg-white data-[state=active]:font-semibold data-[state=active]:text-[#0a63f7] data-[state=active]:shadow-[0_1px_3px_rgba(16,24,40,0.10)]"
              >
                {t("Auth:Registration:NewPatient", "مريض جديد", "New patient")}
              </TabsTrigger>
              <TabsTrigger
                value="existing"
                className="rounded-[9px] py-2.5 text-[13.5px] font-medium text-[#8b929d] data-[state=active]:bg-white data-[state=active]:font-semibold data-[state=active]:text-[#0a63f7] data-[state=active]:shadow-[0_1px_3px_rgba(16,24,40,0.10)]"
              >
                {t("Auth:Registration:RegisteredPatient", "مريض مسجّل", "Registered patient")}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <h2 className="mt-5 font-display text-[21px] font-bold tracking-[-0.3px] text-[#0d1b2a] lg:mt-[26px] lg:text-[23px]">
            {t("Auth:Ui:Start", "ادخل لتبدأ جلستك", "Sign in to start your session")}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[#98a0ac]">{t("Auth:Ui:Safe", "تسجيل آمن وسريع وسهل", "Secure, fast and easy sign-in")}</p>

          <form onSubmit={onSubmit} noValidate>
            <div className="mt-5">
              <Label
                htmlFor="identifier"
                className="mb-2 block text-[12.5px] font-medium text-[#5b6472]"
              >
                {t("Auth:Login:IdentifierPlaceholder", "البريد الإلكتروني / الجوال", "Email / Username / Mobile")}
              </Label>
              <div className="flex h-[46px] items-center gap-2.5 rounded-[11px] border border-[#eceef2] bg-[#f6f7f9] px-3.5 transition-colors focus-within:border-[#b9d4ff] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#1668f5]/10">
                <span className="flex shrink-0 items-center gap-2 text-[13.5px] font-semibold text-[#0a63f7]">
                  EG +20
                  <span className="h-[18px] w-px bg-[#dfe3ea]" />
                </span>
                <Input
                  id="identifier"
                  dir={dir}
                  type="text"
                  inputMode="tel"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="h-full rounded-none border-0 bg-transparent px-0 text-start text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
            </div>

            <div className="mt-5">
              <Label
                htmlFor="password"
                className="mb-2 block text-[12.5px] font-medium text-[#5b6472]"
              >
                {t("Auth:Form:Password", "كلمة المرور", "Password")}
              </Label>
              <div className="flex h-[46px] items-center gap-2.5 rounded-[11px] border border-[#eceef2] bg-[#f6f7f9] px-3.5 transition-colors focus-within:border-[#b9d4ff] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#1668f5]/10">
                <Lock className="h-[15px] w-[15px] shrink-0 text-[#6b7280]" />
                <Input
                  id="password"
                  dir={dir}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-full rounded-none border-0 bg-transparent px-0 text-start text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={t("Auth:Form:TogglePasswordVisibility", "إظهار أو إخفاء كلمة المرور", "Show or hide password")}
                  className="grid shrink-0 cursor-pointer place-items-center p-0.5 text-[#9aa1ad] transition-colors hover:text-[#6b7280]"
                >
                  {showPassword ? (
                    <Eye className="h-[18px] w-[18px]" />
                  ) : (
                    <EyeOff className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
              <a
                href="#"
                className="mt-2.5 inline-block text-[11.5px] text-[#7b8494] underline underline-offset-2 transition-colors hover:text-[#0a63f7]"
              >
                {t("Auth:Recovery:ForgotPassword", "نسيت كلمة المرور؟", "Forgot password?")}
              </a>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="mt-6 h-12 w-full cursor-pointer rounded-[11px] bg-[#0a63f7] text-[15px] font-semibold text-white shadow-none transition-colors hover:bg-[#0a58dd]"
            >
              {submitting ? t("Auth:Messages:LoggingIn", "جارٍ تسجيل الدخول...", "Logging in...") : t("Auth:Login:Title", "تسجيل الدخول", "Sign in")}
            </Button>
          </form>

          <a
            href="#"
            className="mt-5 self-center text-[13.5px] font-semibold text-[#0a63f7] hover:underline"
          >
            {t("Auth:Login:WithCode", "الدخول بكود", "Login with code")}
          </a>
        </section>
      </div>
    </div>
  );
}
