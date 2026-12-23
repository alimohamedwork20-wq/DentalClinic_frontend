import { CalendarDays, Clock, Users, Stethoscope, BadgeDollarSign, RefreshCw } from "lucide-react";

import { useClinicData } from "@/hooks/useClinicData";
import { money } from "@/lib/labels";
import AppLink from "@/components/AppLink";
import BackendPendingNotice from "@/components/shared/BackendPendingNotice";
import { Button } from "@/components/ui/button";
import { useLocalization } from "@/context/LocalizationContext";

// The dashboard reads real data from DentalClinic_backend:
//   /api/app/patients, /api/app/doctor, /api/app/specialty
// Appointments have no endpoint yet, so that card and that list say so instead
// of showing anything made up.
export default function DashboardPage() {
  const { localize } = useLocalization("Dashboard");
  const { specialties, totals, loading, errors, reload } = useClinicData();

  const stats = [
    {
      label: localize("Dashboard:Texts:NumberOfPatients", "عدد المرضى"),
      value: totals.patients,
      icon: Users,
      cls: "bg-success/15 text-success",
    },
    {
      label: localize("Dashboard:Texts:NumberOfDoctors", "عدد الأطباء"),
      value: totals.doctors,
      icon: Stethoscope,
      cls: "bg-accent text-accent-foreground",
    },
    {
      label: localize("Dashboard:Texts:NumberOfSpecialties", "عدد التخصصات"),
      value: totals.specialties,
      icon: BadgeDollarSign,
      cls: "bg-primary/10 text-primary",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{localize("Dashboard:Texts:Welcome", "أهلاً بك")}</h1>

          <p className="mt-1 text-muted-foreground">
            {new Date().toLocaleDateString("ar-SA", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <Button variant="outline" onClick={() => void reload()} disabled={loading}>
          <RefreshCw className="ml-2 h-4 w-4" />
          {localize("Dashboard:Texts:Refresh", "تحديث")}
        </Button>
      </div>

      {errors.length > 0 && (
        <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4">
          <p className="font-semibold text-destructive">
            {localize("Dashboard:Texts:UnableToLoadData", "تعذر تحميل البيانات من الباك إند")}
          </p>

          <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
            {errors.map((error) => (
              <li key={error.resource}>
                <span dir="ltr" className="font-mono text-xs">
                  /api/app/{error.resource === "doctors" ? "doctor" : error.resource}
                </span>
                {" — "}
                {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm"
          >
            <span className={`grid h-12 w-12 place-items-center rounded-xl ${s.cls}`}>
              <s.icon className="h-6 w-6" />
            </span>

            <div>
              <div className="text-2xl font-bold">{loading ? "…" : s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          </div>
        ))}

        <div className="flex items-center gap-4 rounded-2xl border border-dashed bg-card p-5 shadow-sm">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-warning/15 text-warning">
            <CalendarDays className="h-6 w-6" />
          </span>

          <div>
            <div className="text-2xl font-bold">—</div>
            <div className="text-sm text-muted-foreground">
              {localize("Dashboard:Texts:TodaySAppointments", "مواعيد اليوم")}
            </div>
            <div className="text-xs text-warning">
              {localize("Dashboard:Texts:WaitingForAppointmentsEndpoint", "بانتظار endpoint المواعيد")}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {localize("Dashboard:Texts:SpecialtiesAndPrices", "التخصصات والأسعار")}
            </h2>

            <AppLink to="/specialties" className="text-sm text-primary hover:underline">
              {localize("Dashboard:Texts:ViewAll", "عرض الكل")}
            </AppLink>
          </div>

          {loading ? (
            <p className="py-6 text-center text-muted-foreground">
              {localize("Dashboard:Texts:Loading", "جارِ التحميل…")}
            </p>
          ) : specialties.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">
              {localize("Dashboard:Texts:NoSpecialtiesYet", "لا توجد تخصصات مسجلة بعد")}
            </p>
          ) : (
            <div className="divide-y">
              {specialties.slice(0, 5).map((specialty) => (
                <div key={specialty.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <div className="font-medium">{specialty.name}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      {specialty.description || "—"}
                    </div>
                  </div>

                  <div className="shrink-0 text-end">
                    <div className="font-semibold text-primary">{money(specialty.price)}</div>
                    <div className="text-xs text-muted-foreground" dir="ltr">
                      {specialty.duration || "—"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {localize("Dashboard:Texts:TodaySAppointments", "مواعيد اليوم")}
            </h2>

            <AppLink to="/appointments" className="text-sm text-primary hover:underline">
              {localize("Dashboard:Texts:ViewAllAppointments", "عرض كل المواعيد")}
            </AppLink>
          </div>

          <BackendPendingNotice
            title={localize(
              "Dashboard:Texts:AppointmentsPendingTitle",
              "المواعيد لسه محتاجة endpoint في الباك إند",
            )}
            message={localize(
              "Dashboard:Texts:AppointmentsPendingMessage",
              "الأرقام فوق والتخصصات جاية من الـ API الحقيقي. جدول المواعيد فاضي لأن DentalClinic_backend فيه Patients و Doctors و Specialties بس، ومفيش Appointment ولا Visit.",
            )}
            endpoints={[
              "Appointment entity + IAppointmentAppService",
              "GET  /api/app/appointment?FromDate=&ToDate=&Status=",
              "POST /api/app/appointment",
              "PUT  /api/app/appointment/{id}",
            ]}
          />

          <div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground shadow-sm">
            <Clock className="mb-2 h-4 w-4 text-primary" />
            {localize(
              "Dashboard:Texts:RealDataHint",
              "كل اللي ظاهر هنا متقري من الباك إند مباشرة، ومفيش أي بيانات وهمية في المشروع.",
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
