import { CalendarDays, Users, Clock, Stethoscope } from "lucide-react";
import { useTable } from "@/lib/mock-db";
import { StatusBadge } from "@/components/StatusBadge";
import AppLink from "@/components/AppLink";
import { useLocalization } from "@/context/LocalizationContext";

export default function DashboardPage() {
  const { localize } = useLocalization("Dashboard");
  const appts = useTable("appointments");
  const patients = useTable("patients");
  const doctors = useTable("doctors");
  const today = new Date().toISOString().slice(0, 10);
  const todays = appts
    .filter((a) => a.appointment_date === today)
    .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time));
  const pending = appts.filter((a) => a.status === "pending").length;
  const name = (list, id) =>
    list.find((x) => x.id === id)?.full_name ?? list.find((x) => x.id === id)?.name ?? "—";

  const stats = [
    {
      label: localize("Dashboard:Texts:TodaySAppointments"),
      value: todays.length,
      icon: CalendarDays,
      cls: "bg-primary/10 text-primary",
    },
    {
      label: localize("Dashboard:Texts:WaitingForConfirmation"),
      value: pending,
      icon: Clock,
      cls: "bg-warning/15 text-warning",
    },
    {
      label: localize("Dashboard:Texts:NumberOfPatients"),
      value: patients.length,
      icon: Users,
      cls: "bg-success/15 text-success",
    },
    {
      label: localize("Dashboard:Texts:NumberOfDoctors"),
      value: doctors.length,
      icon: Stethoscope,
      cls: "bg-accent text-accent-foreground",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{localize("Dashboard:Texts:Welcome")}</h1>
        <p className="mt-1 text-muted-foreground">
          {new Date().toLocaleDateString("ar-SA", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>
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
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {localize("Dashboard:Texts:TodaySAppointments")}
          </h2>
          <AppLink to="/appointments" className="text-sm text-primary hover:underline">
            {localize("Dashboard:Texts:ViewAllAppointments")}
          </AppLink>
        </div>
        {todays.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">
            {localize("Dashboard:Texts:NoAppointmentsToday")}
          </p>
        ) : (
          <div className="divide-y">
            {todays.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-4 py-3">
                <span
                  className="w-16 rounded-lg bg-secondary px-2 py-1 text-center font-mono text-sm"
                  dir="ltr"
                >
                  {a.appointment_time}
                </span>
                <div className="flex-1">
                  <div className="font-medium">{name(patients, a.patient_id)}</div>
                  <div className="text-xs text-muted-foreground">
                    {name(services, a.service_id)} • {name(doctors, a.doctor_id)}
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
