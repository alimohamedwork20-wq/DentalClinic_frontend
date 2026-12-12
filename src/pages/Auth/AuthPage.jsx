import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Lock, Plus, Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { useNavigation } from "@/context/NavigationContext";

/* ---------------------------------- نجوم الزينة --------------------------------- */

function Spark({ className = "" }) {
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

export default function AuthPage() {
  const { navigate } = useNavigation();
  const [tab, setTab] = useState("existing");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // mock login: بدّلها بنداء الـ API لما الباك إند يجهز
  const onSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error("أدخل البريد أو رقم الجوال وكلمة المرور");
      return;
    }
    toast.success("تم تسجيل الدخول");
    navigate("dashboard");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#86d1f5_0%,#9bd6f6_55%,#a4daf7_100%)] px-4 py-8 sm:px-5 sm:py-10">
      <div className="grid w-full max-w-[1180px] overflow-hidden rounded-[24px] bg-white shadow-[0_40px_80px_-34px_rgba(9,52,105,0.40),0_2px_8px_rgba(9,52,105,0.06)] sm:rounded-[30px] lg:min-h-[680px] lg:grid-cols-2">
        {/* ============ لوحة الرسم ============ */}
        <section className="relative flex flex-col overflow-hidden bg-[linear-gradient(202deg,#f9fbff_0%,#eaf3fe_46%,#d6e8fd_100%)] px-[22px] pt-7 sm:px-9 sm:pt-10 lg:px-[34px] lg:pt-[42px]">
          <DecorativeArcs />

          <h1 className="relative font-display text-[19px] font-bold leading-[1.36] tracking-[-0.3px] text-[#0b1727] sm:text-[22px] lg:text-[25px]">
            احمِ نفسك وعائلتك <span aria-hidden="true">—</span>
            <Spark className="ms-1 inline-block h-[1.02em] w-[1.02em] -translate-y-[0.12em] text-[#1668f5]" />
            <br /> مواعيد أونلاين بسهولة.
          </h1>

          <Spark className="mt-2.5 ms-0.5 h-4 w-4 text-[#1668f5] lg:h-5 lg:w-5" />

          <div className="relative mt-3.5 h-[340px] w-full overflow-hidden rounded-[28px] bg-[#1a7bf7] lg:mt-3.5 lg:h-auto lg:min-h-[300px] lg:flex-1 lg:rounded-[40px]">
            <img
              src="/ImageDoc.png"
              alt=""
              className="absolute bottom-0 left-1/2 h-[94%] w-auto max-w-none -translate-x-1/2 object-contain"
            />

            <span className="absolute start-[5%] top-[61%] inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] font-semibold text-[#16233a] shadow-[0_6px_14px_-6px_rgba(8,38,80,0.35)] lg:gap-[7px] lg:px-[13px] lg:text-xs">
              <Syringe className="h-3.5 w-3.5 shrink-0 text-[#1668f5]" />
              ١٢٬٠٠٠+ مريض
            </span>

            <span className="absolute end-[3%] bottom-[10%] inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-[11px] font-semibold text-[#16233a] shadow-[0_6px_14px_-6px_rgba(8,38,80,0.35)] lg:gap-[7px] lg:px-[13px] lg:text-xs">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              ٩٨٪ رضا المرضى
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
              عيادة الابتسامة
            </span>
          </div>

          <Tabs value={tab} onValueChange={setTab} dir="rtl">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 rounded-xl bg-[#f1f2f4] p-1">
              <TabsTrigger
                value="new"
                className="rounded-[9px] py-2.5 text-[13.5px] font-medium text-[#8b929d] data-[state=active]:bg-white data-[state=active]:font-semibold data-[state=active]:text-[#0a63f7] data-[state=active]:shadow-[0_1px_3px_rgba(16,24,40,0.10)]"
              >
                مريض جديد
              </TabsTrigger>
              <TabsTrigger
                value="existing"
                className="rounded-[9px] py-2.5 text-[13.5px] font-medium text-[#8b929d] data-[state=active]:bg-white data-[state=active]:font-semibold data-[state=active]:text-[#0a63f7] data-[state=active]:shadow-[0_1px_3px_rgba(16,24,40,0.10)]"
              >
                مريض مسجّل
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <h2 className="mt-5 font-display text-[21px] font-bold tracking-[-0.3px] text-[#0d1b2a] lg:mt-[26px] lg:text-[23px]">
            ادخل لتبدأ جلستك
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[#98a0ac]">تسجيل آمن وسريع وسهل</p>

          <form onSubmit={onSubmit} noValidate>
            <div className="mt-5">
              <Label
                htmlFor="identifier"
                className="mb-2 block text-[12.5px] font-medium text-[#5b6472]"
              >
                البريد الإلكتروني / الجوال
              </Label>
              <div className="flex h-[46px] items-center gap-2.5 rounded-[11px] border border-[#eceef2] bg-[#f6f7f9] px-3.5 transition-colors focus-within:border-[#b9d4ff] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#1668f5]/10">
                <span className="flex shrink-0 items-center gap-2 text-[13.5px] font-semibold text-[#0a63f7]">
                  EG +20
                  <span className="h-[18px] w-px bg-[#dfe3ea]" />
                </span>
                <Input
                  id="identifier"
                  dir="ltr"
                  type="text"
                  inputMode="tel"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="h-full rounded-none border-0 bg-transparent px-0 text-right text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
            </div>

            <div className="mt-5">
              <Label
                htmlFor="password"
                className="mb-2 block text-[12.5px] font-medium text-[#5b6472]"
              >
                كلمة المرور
              </Label>
              <div className="flex h-[46px] items-center gap-2.5 rounded-[11px] border border-[#eceef2] bg-[#f6f7f9] px-3.5 transition-colors focus-within:border-[#b9d4ff] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#1668f5]/10">
                <Lock className="h-[15px] w-[15px] shrink-0 text-[#6b7280]" />
                <Input
                  id="password"
                  dir="ltr"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-full rounded-none border-0 bg-transparent px-0 text-right text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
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
                نسيت كلمة المرور؟
              </a>
            </div>

            <Button
              type="submit"
              className="mt-6 h-12 w-full cursor-pointer rounded-[11px] bg-[#0a63f7] text-[15px] font-semibold text-white shadow-none transition-colors hover:bg-[#0a58dd]"
            >
              تسجيل الدخول
            </Button>
          </form>

          <a
            href="#"
            className="mt-5 self-center text-[13.5px] font-semibold text-[#0a63f7] hover:underline"
          >
            الدخول بكود
          </a>
        </section>
      </div>
    </div>
  );
}
