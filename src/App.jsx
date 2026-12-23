import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Stethoscope,
  ClipboardList,
  BadgeDollarSign,
  LogOut,
  Sparkles,
  Menu,
  X,
  ShieldCheck,
  KeyRound,
  Languages,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { AuthService } from "@/services/AuthService";
import { NavigationContext } from "@/context/NavigationContext";
import { LocalizationProvider, useLocalization } from "@/context/LocalizationContext";
import { AuthorizationProvider, hasPermission, PERMISSIONS } from "@/services/Authorization";

import LandingPage from "@/pages/Landing/LandingPage";
import AuthPage from "@/pages/Auth/AuthPage";
import PatientPinPage from "@/pages/Auth/PatientPinPage";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import AppointmentsPage from "@/pages/Appointments/AppointmentsPage";
import PatientsPage from "@/pages/Patients/PatientsPage";
import PatientFilePage from "@/pages/Patients/PatientFilePage";
import DoctorsPage from "@/pages/Doctors/DoctorsPage";
import SpecialtiesPage from "@/pages/Specialties/SpecialtiesPage";
import VisitsPage from "@/pages/Visits/VisitsPage";
import PatientPortalPage from "@/pages/PatientPortal/PatientPortalPage";
import DoctorPortalPage from "@/pages/DoctorPortal/DoctorPortalPage";
import RolesPage from "@/pages/Roles/RolesPage";
import PermissionsPage from "@/pages/Permissions/PermissionsPage";
import SetPasswordPage from "@/pages/Doctors/SetPasswordPage";

const pages = {
  landing: LandingPage,
  auth: AuthPage,
  patientPin: PatientPinPage,
  dashboard: DashboardPage,
  appointments: AppointmentsPage,
  patients: PatientsPage,
  patientFile: PatientFilePage,
  doctors: DoctorsPage,
  specialties: SpecialtiesPage,
  visits: VisitsPage,
  patientPortal: PatientPortalPage,
  doctorPortal: DoctorPortalPage,
  roles: RolesPage,
  permissions: PermissionsPage,
  setPassword: SetPasswordPage,
};

const navigationItems = [
  {
    id: "dashboard",
    label: "Auth:Navigation:Dashboard",
    fallback: "لوحة التحكم",
    icon: LayoutDashboard,
  },
  {
    id: "appointments",
    label: "Auth:Navigation:Appointments",
    fallback: "المواعيد",
    icon: CalendarDays,
  },
  {
    id: "patients",
    label: "Auth:Navigation:Patients",
    fallback: "المرضى",
    icon: Users,
    requiredPolicy: PERMISSIONS.Patients.View,
  },
  {
    id: "visits",
    label: "Auth:Navigation:Visits",
    fallback: "الزيارات",
    icon: ClipboardList,
  },
  {
    id: "doctors",
    label: "Auth:Navigation:Doctors",
    fallback: "الأطباء",
    icon: Stethoscope,
    requiredPolicy: PERMISSIONS.Doctors.View,
  },
  {
    id: "specialties",
    label: "Auth:Navigation:Specialties",
    fallback: "التخصصات",
    icon: BadgeDollarSign,
    requiredPolicy: PERMISSIONS.Specialties.View,
  },
  {
    id: "patientPortal",
    label: "Auth:Navigation:PatientPortal",
    fallback: "بوابة المريض",
    icon: Users,
  },
  {
    id: "doctorPortal",
    label: "Auth:Navigation:DoctorPortal",
    fallback: "بوابة الطبيب",
    icon: Stethoscope,
  },
  {
    id: "roles",
    label: "Auth:Navigation:Roles",
    fallback: "الأدوار",
    icon: ShieldCheck,
    requiredPolicy: PERMISSIONS.Roles.View,
  },
  {
    id: "permissions",
    label: "Auth:Navigation:Permissions",
    fallback: "الصلاحيات",
    icon: KeyRound,
    requiredPolicy: PERMISSIONS.Permissions.View,
  },
];

function LanguageButton() {
  const { language, setLanguage } = useLocalization();

  return (
    <button
      type="button"
      onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
      aria-label={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
    >
      <Languages className="h-4 w-4" />
      {language === "ar" ? "English" : "العربية"}
    </button>
  );
}

function LocalizedLabel({ value, fallback }) {
  const { localize } = useLocalization();
  return localize(value, fallback);
}

function AppContent() {
  const readLocation = () => {
    if (typeof window === "undefined") {
      return { page: "landing", params: {} };
    }

    const match = window.location.pathname.match(/^\/set-password\/([^/]+)\/([^/]+)\/?$/);

    if (match) {
      try {
        return {
          page: "setPassword",
          params: {
            resetToken: decodeURIComponent(match[1]),
            userId: decodeURIComponent(match[2]),
          },
        };
      } catch {
        return {
          page: "setPassword",
          params: { invalid: true },
        };
      }
    }

    try {
      const saved = JSON.parse(sessionStorage.getItem("dental-clinic-location") || "null");

      return saved && pages[saved.page] && saved.page !== "setPassword"
        ? { page: saved.page, params: saved.params || {} }
        : { page: "landing", params: {} };
    } catch {
      return { page: "landing", params: {} };
    }
  };

  const [location, setLocation] = useState(readLocation);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { configuration, grantedPolicies, refreshConfiguration, direction, localize } =
    useLocalization();

  const isRtl = direction === "rtl";

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (location.page !== "setPassword") {
      sessionStorage.setItem("dental-clinic-location", JSON.stringify(location));
    }
  }, [location]);

  useEffect(() => {
    const handlePopState = () => setLocation(readLocation());

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const isGranted = (permissionName) => hasPermission(grantedPolicies, permissionName);

  useEffect(() => {
    if (["landing", "auth"].includes(location.page)) return;

    refreshConfiguration().catch(() => {});
  }, [location.page, refreshConfiguration]);

  const navigate = (page, params = {}) => {
    if (!pages[page]) return;

    setLocation({ page, params });
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();

      await refreshConfiguration().catch(() => {});

      sessionStorage.removeItem("dental-clinic-location");

      toast.success("تم تسجيل الخروج بنجاح");
      navigate("landing");
    } catch (error) {
      toast.error(error?.message || localize("Auth:Navigation:LogoutFailed"));
    }
  };

  const ActivePage = pages[location.page];

  const isPanel = !["landing", "auth", "patientPin", "setPassword"].includes(location.page);

  const isPatientPortal = location.page === "patientPortal";
  const isDoctorPortal = location.page === "doctorPortal";

  // Determine the current user's role.
  const roles = (configuration?.currentUser?.roles ?? []).map((role) => String(role).toLowerCase());

  // Admin has access to the full navigation.
  // Patients and doctors are restricted to their own portals.
  const portal = roles.includes("admin")
    ? null
    : roles.includes("patient")
      ? "patientPortal"
      : roles.includes("doctor")
        ? "doctorPortal"
        : null;

  // Redirect patients and doctors to their own portal.
  useEffect(() => {
    if (portal && isPanel && location.page !== portal) {
      setLocation({ page: portal, params: {} });
      setMobileOpen(false);
    }
  }, [portal, isPanel, location.page]);

  // Filter navigation according to role and permissions.
  const visibleNavigationItems = navigationItems
    .filter((item) => !portal || item.id === portal)
    .filter((item) => !item.requiredPolicy || isGranted(item.requiredPolicy));

  const pagePolicies = {
    patients: PERMISSIONS.Patients.View,
    patientFile: PERMISSIONS.Patients.View,
    doctors: PERMISSIONS.Doctors.View,
    specialties: PERMISSIONS.Specialties.View,
    roles: PERMISSIONS.Roles.View,
    permissions: PERMISSIONS.Permissions.View,
  };

  const publicPages = new Set(["dashboard", "appointments", "visits", "patientPortal", "doctorPortal"]);

  const requiredPagePolicy = pagePolicies[location.page];

  const isPageAllowed =
    publicPages.has(location.page) ||
    (Boolean(requiredPagePolicy) && isGranted(requiredPagePolicy));

  return (
    <AuthorizationProvider value={{ grantedPolicies }}>
      <NavigationContext.Provider value={{ ...location, navigate }}>
        <Toaster position="top-center" richColors />

        {!isPanel && location.page !== "landing" && (
          <div className="fixed left-4 top-4 z-50">
            <LanguageButton />
          </div>
        )}

        {!isPanel ? (
          location.page === "setPassword" ? (
            <ActivePage userId={location.params?.userId} resetToken={location.params?.resetToken} />
          ) : (
            <ActivePage />
          )
        ) : (
          <div className="flex min-h-screen">
            {mobileOpen && (
              <div
                className="fixed inset-0 z-30 bg-foreground/30 md:hidden"
                onClick={() => setMobileOpen(false)}
              />
            )}

            <aside
              className={cn(
                "fixed inset-y-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-foreground transition-transform md:sticky md:inset-auto md:top-0 md:h-screen md:translate-x-0",
                isRtl ? "right-0 md:right-auto" : "left-0 md:left-auto",
                mobileOpen ? "translate-x-0" : isRtl ? "translate-x-full" : "-translate-x-full",
              )}
            >
              <div className="flex items-center justify-between gap-2 px-5 py-6">
                <div className="flex items-center gap-2 font-display text-lg font-bold">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
                    <Sparkles className="h-5 w-5" />
                  </span>

                  <LocalizedLabel value="Auth:Navigation:ClinicName" fallback="عيادة الابتسامة" />
                </div>

                <button
                  className="md:hidden"
                  onClick={() => setMobileOpen(false)}
                  aria-label={localize("Auth:Navigation:Close")}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
                {visibleNavigationItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm transition-colors hover:bg-sidebar-accent",
                      (location.page === item.id ||
                        (location.page === "patientFile" && item.id === "patients")) &&
                        "bg-sidebar-primary font-semibold text-sidebar-primary-foreground hover:bg-sidebar-primary",
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <LocalizedLabel value={item.label} fallback={item.fallback} />
                  </button>
                ))}
              </nav>

              <div className="border-t border-sidebar-border p-4">
                <div className="mb-1 text-sm font-semibold">
                  <LocalizedLabel
                    value={
                      isPatientPortal
                        ? "Auth:Navigation:PatientAccount"
                        : isDoctorPortal
                          ? "Auth:Navigation:DoctorAccount"
                          : "Auth:Navigation:ClinicManager"
                    }
                    fallback={
                      isPatientPortal ? "حساب المريض" : isDoctorPortal ? "حساب الطبيب" : "مدير العيادة"
                    }
                  />
                </div>

                <div className="mb-3 text-xs opacity-70">
                  <LocalizedLabel value="Auth:Navigation:DemoMode" fallback="وضع تجريبي" />
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-sidebar-accent"
                >
                  <LogOut className="h-4 w-4" />
                  <LocalizedLabel value="Auth:Navigation:Logout" fallback="تسجيل الخروج" />
                </button>
              </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
              <header className="flex items-center justify-between gap-3 border-b bg-card px-4 py-3">
                <div className="flex items-center gap-3">
                  <button
                    className="md:hidden"
                    onClick={() => setMobileOpen(true)}
                    aria-label={localize("Auth:Navigation:OpenMenu")}
                  >
                    <Menu className="h-6 w-6" />
                  </button>

                  <span className="font-display font-bold md:hidden">
                    <LocalizedLabel value="Auth:Navigation:ClinicName" fallback="عيادة الابتسامة" />
                  </span>
                </div>

                <LanguageButton />
              </header>

              <main className="flex-1 p-4 md:p-8">
                {isPageAllowed ? (
                  <ActivePage id={location.params?.id} />
                ) : (
                  <div
                    role="alert"
                    className="rounded-xl border p-8 text-center text-muted-foreground"
                  >
                    {localize("Auth:Navigation:AccessDenied", "لا تملك صلاحية الوصول لهذه الصفحة")}
                  </div>
                )}
              </main>
            </div>
          </div>
        )}
      </NavigationContext.Provider>
    </AuthorizationProvider>
  );
}

export default function App() {
  return (
    <LocalizationProvider>
      <AppContent />
    </LocalizationProvider>
  );
}
