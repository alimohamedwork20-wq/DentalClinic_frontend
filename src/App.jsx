import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, CalendarDays, Stethoscope, ClipboardList, BadgeDollarSign,
  LogOut, Sparkles, Menu, X, ShieldCheck, KeyRound, Languages,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { AuthService } from "@/services/AuthService";
import { NavigationContext } from "@/context/NavigationContext";
import { LocalizationProvider, useLocalization } from "@/context/LocalizationContext";
import { AuthorizationProvider, PermissionGate, PERMISSIONS } from "@/services/Authorization";
import LandingPage from "@/pages/Landing/LandingPage";
import AuthPage from "@/pages/Auth/AuthPage";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import AppointmentsPage from "@/pages/Appointments/AppointmentsPage";
import PatientsPage from "@/pages/Patients/PatientsPage";
import PatientFilePage from "@/pages/Patients/PatientFilePage";
import DoctorsPage from "@/pages/Doctors/DoctorsPage";
import ServicesPage from "@/pages/Services/ServicesPage";
import VisitsPage from "@/pages/Visits/VisitsPage";
import PatientPortalPage from "@/pages/PatientPortal/PatientPortalPage";
import DoctorPortalPage from "@/pages/DoctorPortal/DoctorPortalPage";
import RolesPage from "@/pages/Roles/RolesPage";
import PermissionsPage from "@/pages/Permissions/PermissionsPage";

const pages = {
  landing: LandingPage, auth: AuthPage, dashboard: DashboardPage, appointments: AppointmentsPage,
  patients: PatientsPage, patientFile: PatientFilePage, doctors: DoctorsPage, services: ServicesPage,
  visits: VisitsPage, patientPortal: PatientPortalPage, doctorPortal: DoctorPortalPage,
  roles: RolesPage, permissions: PermissionsPage,
};

const navigationItems = [
  { id: "dashboard", label: "الرئيسية", icon: LayoutDashboard },
  { id: "appointments", label: "المواعيد والحجوزات", icon: CalendarDays, permission: PERMISSIONS.Appointments.View },
  { id: "patients", label: "سجلات المرضى", icon: Users, permission: PERMISSIONS.Patients.View },
  { id: "visits", label: "سجل الزيارات", icon: ClipboardList, permission: PERMISSIONS.Visits.View },
  { id: "services", label: "الخدمات والأسعار", icon: BadgeDollarSign, permission: PERMISSIONS.Services.View },
  { id: "doctors", label: "الأطباء", icon: Stethoscope, permission: PERMISSIONS.Doctors.View },
  { id: "patientPortal", label: "بوابة المريض", icon: Users },
  { id: "doctorPortal", label: "بوابة الطبيب", icon: Stethoscope },
  { id: "roles", label: "إدارة الأدوار", icon: ShieldCheck, permission: PERMISSIONS.Roles.View },
  { id: "permissions", label: "إدارة الصلاحيات", icon: KeyRound, permission: PERMISSIONS.Permissions.View },
];

function LanguageButton() {
  const { language, setLanguage } = useLocalization();
  return (
    <button type="button" onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
      aria-label={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
      <Languages className="h-4 w-4" />{language === "ar" ? "English" : "العربية"}
    </button>
  );
}

function LocalizedLabel({ value }) {
  const { localize } = useLocalization();
  return localize(value);
}

function AppContent() {
  const [location, setLocation] = useState({ page: "landing", params: {} });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [grantedPolicies, setGrantedPolicies] = useState({});

  useEffect(() => {
    if (["landing", "auth"].includes(location.page)) return;
    let active = true;
    AuthService.getApplicationConfiguration(true)
      .then((configuration) => {
        if (active) setGrantedPolicies(configuration?.auth?.grantedPolicies ?? {});
      })
      .catch(() => { if (active) setGrantedPolicies({}); });
    return () => { active = false; };
  }, [location.page]);

  const navigate = (page, params = {}) => {
    if (!pages[page]) return;
    setLocation({ page, params });
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      setGrantedPolicies({});
      toast.success("تم تسجيل الخروج بنجاح");
      navigate("auth");
    } catch (error) {
      toast.error(error?.message || "تعذر تسجيل الخروج. حاول مرة أخرى.");
    }
  };

  const ActivePage = pages[location.page];
  const isPanel = !["landing", "auth"].includes(location.page);
  const isPatientPortal = location.page === "patientPortal";
  const isDoctorPortal = location.page === "doctorPortal";
  const visibleNavigationItems = isPatientPortal
    ? [{ id: "patientPortal", label: "بوابة المريض", icon: Users }]
    : isDoctorPortal
      ? [{ id: "doctorPortal", label: "بوابة الطبيب", icon: Stethoscope }]
      : navigationItems;

  return (
    <AuthorizationProvider value={{ grantedPolicies }}>
      <NavigationContext.Provider value={{ ...location, navigate }}>
        <Toaster position="top-center" richColors />
        {!isPanel && <div className="fixed left-4 top-4 z-50"><LanguageButton /></div>}
        {!isPanel ? <ActivePage /> : (
          <div className="flex min-h-screen">
            {mobileOpen && <div className="fixed inset-0 z-30 bg-foreground/30 md:hidden" onClick={() => setMobileOpen(false)} />}
            <aside className={cn(
              "fixed inset-y-0 right-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0",
              mobileOpen ? "translate-x-0" : "translate-x-full",
            )}>
              <div className="flex items-center justify-between gap-2 px-5 py-6">
                <div className="flex items-center gap-2 font-display text-lg font-bold">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><Sparkles className="h-5 w-5" /></span>
                  <LocalizedLabel value="عيادة الابتسامة" />
                </div>
                <button className="md:hidden" onClick={() => setMobileOpen(false)} aria-label="إغلاق"><X className="h-5 w-5" /></button>
              </div>
              <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
                {visibleNavigationItems.map((item) => (
                  <PermissionGate key={item.id} permission={item.permission}>
                    <button type="button" onClick={() => navigate(item.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-sm transition-colors hover:bg-sidebar-accent",
                        (location.page === item.id || (location.page === "patientFile" && item.id === "patients")) &&
                          "bg-sidebar-primary font-semibold text-sidebar-primary-foreground hover:bg-sidebar-primary",
                      )}>
                      <item.icon className="h-5 w-5" /><LocalizedLabel value={item.label} />
                    </button>
                  </PermissionGate>
                ))}
              </nav>
              <div className="border-t border-sidebar-border p-4">
                <div className="mb-1 text-sm font-semibold"><LocalizedLabel value={isPatientPortal ? "حساب المريض" : isDoctorPortal ? "حساب الطبيب" : "مدير العيادة"} /></div>
                <div className="mb-3 text-xs opacity-70"><LocalizedLabel value="وضع تجريبي — بيانات وهمية" /></div>
                <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-sidebar-accent">
                  <LogOut className="h-4 w-4" /><LocalizedLabel value="تسجيل الخروج" />
                </button>
              </div>
            </aside>
            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex items-center justify-between gap-3 border-b bg-card px-4 py-3">
                <div className="flex items-center gap-3">
                  <button className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="القائمة"><Menu className="h-6 w-6" /></button>
                  <span className="font-display font-bold md:hidden"><LocalizedLabel value="عيادة الابتسامة" /></span>
                </div>
                <LanguageButton />
              </header>
              <main className="flex-1 p-4 md:p-8"><ActivePage id={location.params?.id} /></main>
            </div>
          </div>
        )}
      </NavigationContext.Provider>
    </AuthorizationProvider>
  );
}

export default function App() {
  return <LocalizationProvider><AppContent /></LocalizationProvider>;
}
