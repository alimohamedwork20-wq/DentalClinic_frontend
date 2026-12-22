import { ArrowRight, CalendarCheck, CalendarDays, Check, Crown, Heart, Smile, Sparkles, ShieldCheck, Users, Wrench } from "lucide-react";
import AppLink from "@/components/AppLink";
import { useLocalization } from "@/context/LocalizationContext";

const text = {
  en: {
    nav: ["Home", "About", "Services", "Our Team", "Contact"], book: "Book Appointment",
    perks: ["Gentle & Professional Care", "Modern Technology", "Experienced Team", "Healthy Smiles for Life"],
    eyebrow: "OUR SERVICES", title: "Comprehensive Dental Care for a Healthier You",
    intro: "From routine checkups to advanced treatments, we provide personalized dental care for the whole family.",
    explore: "Explore Our Services",
    services: ["General Dentistry", "Teeth Whitening", "Orthodontics", "Tooth Extractions", "Dental Implants", "Crowns & Bridges"],
    whyEyebrow: "WHY CHOOSE US", whyTitle: "Your Smile, Our Priority",
    why: "We combine advanced technology with compassionate care to give you the best dental experience. Our goal is to keep your smile healthy, confident and beautiful.",
    checks: ["Clean & Modern Facility", "Flexible Appointment Times", "Insurance Accepted"],
    ctaTitle: "Book Your Appointment Today", ctaText: "Take the first step towards a healthier, brighter smile.", schedule: "Schedule Now",
    footer: ["Better Oral Health", "Brighter Smiles", "Healthier Lives"], lang: "العربية",
  },
  ar: {
    nav: ["الرئيسية", "من نحن", "الخدمات", "فريقنا", "تواصل معنا"], book: "احجز موعد",
    perks: ["رعاية لطيفة ومحترفة", "تقنيات حديثة", "فريق ذو خبرة", "ابتسامة صحية مدى الحياة"],
    eyebrow: "خدماتنا", title: "رعاية شاملة للأسنان من أجل صحة أفضل",
    intro: "من الفحوصات الدورية إلى العلاجات المتقدمة، نقدم رعاية أسنان مخصصة لجميع أفراد العائلة.",
    explore: "اكتشف خدماتنا",
    services: ["طب الأسنان العام", "تبييض الأسنان", "تقويم الأسنان", "خلع الأسنان", "زراعة الأسنان", "التيجان والجسور"],
    whyEyebrow: "لماذا تختارنا", whyTitle: "ابتسامتك أولويتنا",
    why: "نجمع بين التكنولوجيا المتقدمة والرعاية الحانية لنمنحك أفضل تجربة لعلاج الأسنان. هدفنا أن تبقى ابتسامتك صحية وواثقة وجميلة.",
    checks: ["مكان نظيف وحديث", "مواعيد مرنة", "نقبل التأمين"],
    ctaTitle: "احجز موعدك اليوم", ctaText: "خذ الخطوة الأولى نحو ابتسامة أصح وأكثر إشراقاً.", schedule: "احجز الآن",
    footer: ["صحة فم أفضل", "ابتسامات أكثر إشراقاً", "حياة أصح"], lang: "English",
  },
};

function Tooth({ className = "h-6 w-6" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7.5 3C5 3 3.5 5 3.5 7.5c0 2.2 1 3.6 1.5 5.5.6 2.4.6 6 2.3 7.8.9.9 2 .3 2.4-1.2.4-1.6.7-3.6 2.3-3.6s1.9 2 2.3 3.6c.4 1.5 1.5 2.1 2.4 1.2 1.7-1.8 1.7-5.4 2.3-7.8.5-1.9 1.5-3.3 1.5-5.5C20.5 5 19 3 16.5 3c-1.7 0-2.8.9-4.5.9S9.2 3 7.5 3Z" />
    </svg>
  );
}

const perkIcons = [ShieldCheck, Tooth, Users, Heart];
const serviceIcons = [Tooth, Sparkles, Smile, Tooth, Wrench, Crown];
const blue = "text-[#0b66f5]";

export default function LandingPage() {
  const { language, setLanguage } = useLocalization();
  const c = text[language] ?? text.ar;
  const ids = ["home", "about", "services", "team", "contact"];
  return (
    <div className="min-h-screen bg-white text-[#0b2a5b]" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      <style>{`@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap");html{scroll-behavior:smooth}`}</style>
      <header className="flex h-[72px] items-center justify-between gap-4 px-6 md:px-16">
        <div className={`flex items-center gap-2 ${blue}`}><Tooth className="h-10 w-10" /></div>
        <nav className="hidden gap-9 text-sm md:flex">
          {c.nav.map((n, i) => (
            <a key={n} href={`#${ids[i]}`} className={`pb-1 ${i === 0 ? `border-b-2 border-[#0b66f5] font-medium ${blue}` : "hover:text-[#0b66f5]"}`}>{n}</a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setLanguage(language === "ar" ? "en" : "ar")} className="text-sm font-medium hover:text-[#0b66f5]">{c.lang}</button>
          <AppLink to="/auth" className="inline-flex items-center gap-2 rounded-full bg-[#0b66f5] px-5 py-3 text-xs font-semibold text-white shadow hover:bg-[#0954cc]">
            <CalendarDays className="h-4 w-4" />{c.book}
          </AppLink>
        </div>
      </header>

      <section id="home"><img src="/landing/hero.jpg" alt="" className="h-[260px] w-full object-cover object-center md:h-[428px]" /></section>

      <section id="about" className="grid grid-cols-2 gap-y-8 bg-[#f1f7fd] px-6 py-10 md:grid-cols-4 md:px-12">
        {c.perks.map((p, i) => {
          const Icon = perkIcons[i];
          return (
            <div key={p} className="flex flex-col items-center gap-4 px-4 text-center text-sm md:border-e md:border-[#dbe6f3] md:last:border-0">
              <Icon className={`h-10 w-10 ${blue}`} strokeWidth={1.5} />{p}
            </div>
          );
        })}
      </section>

      <section id="services" className="grid items-center gap-10 px-6 py-14 md:grid-cols-[1fr_1.25fr] md:px-16">
        <div>
          <p className={`text-xs font-semibold tracking-wider ${blue}`}>{c.eyebrow}</p>
          <h2 className="mt-3 max-w-md text-3xl font-bold leading-tight">{c.title}</h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-500">{c.intro}</p>
          <AppLink to="/auth" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0b66f5] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#0954cc]">
            {c.explore}<ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </AppLink>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {c.services.map((s, i) => {
            const Icon = serviceIcons[i];
            return (
              <div key={s} className="flex flex-col items-center gap-4 rounded-xl bg-[#f4f8fd] px-3 py-7 text-center text-sm">
                <Icon className={`h-9 w-9 ${blue}`} strokeWidth={1.5} />{s}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </div>
            );
          })}
        </div>
      </section>

      <section id="team" className="grid bg-[#f1f7fd] md:grid-cols-2">
        <img src="/landing/clinic.jpg" alt="" className="h-72 w-full object-cover md:h-full" />
        <div className="px-8 py-12 md:px-14">
          <p className={`text-xs font-semibold tracking-wider ${blue}`}>{c.whyEyebrow}</p>
          <h2 className="mt-3 text-3xl font-bold">{c.whyTitle}</h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-slate-500">{c.why}</p>
          <ul className="mt-6 space-y-3 text-sm">
            {c.checks.map((k) => (
              <li key={k} className="flex items-center gap-3">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-[#0b66f5] text-white"><Check className="h-3 w-3" strokeWidth={3} /></span>{k}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="flex flex-col items-start justify-between gap-6 bg-gradient-to-r from-[#0b5fc9] to-[#2f8bf0] px-6 py-10 text-white md:flex-row md:items-center md:px-16">
        <div className="flex items-center gap-5">
          <CalendarCheck className="h-14 w-14 shrink-0" strokeWidth={1.3} />
          <div><h2 className="text-2xl font-bold">{c.ctaTitle}</h2><p className="mt-1 text-sm opacity-90">{c.ctaText}</p></div>
        </div>
        <AppLink to="/auth" className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-semibold text-[#0b2a5b] shadow-lg">
          <CalendarDays className="h-4 w-4" />{c.schedule}<ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </AppLink>
      </section>

      <footer className="flex flex-wrap items-center justify-center gap-x-16 gap-y-4 px-6 py-8 text-sm">
        {[Tooth, Smile, Heart].map((Icon, i) => (
          <span key={i} className="flex items-center gap-3"><Icon className={`h-7 w-7 ${blue}`} strokeWidth={1.5} />{c.footer[i]}</span>
        ))}
      </footer>
    </div>
  );
}
