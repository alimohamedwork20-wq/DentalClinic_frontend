import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Users,
  Check,
  X,
  CheckCheck,
  ClipboardList,
  UserRound,
  Stethoscope,
  Phone,
  Search,
  CalendarCheck2,
} from "lucide-react";
import { toast } from "sonner";

import { useClinicData } from "@/hooks/useClinicData";
import { StatusBadge } from "@/components/StatusBadge";
import BackendPendingNotice from "@/components/shared/BackendPendingNotice";
import AccountProfileCard from "@/components/shared/AccountProfileCard";
import WorkingHoursCard from "@/pages/DoctorPortal/components/WorkingHoursCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STATUS_LABELS } from "@/lib/labels";
import { useLocalization } from "@/context/LocalizationContext";

const today = () => {
  const d = new Date();

  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};

export default function DoctorPortalPage() {
  const { localize, configuration } = useLocalization("DoctorPortal");

  const [tab, setTab] = useState("overview");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");

  const { patients, doctors, specialties, loading } = useClinicData();

  // Appointments have no backend endpoint yet (no Appointment entity in
  // DentalClinic_backend), so the schedule stays empty until it exists.
  const appointments = [];

  const currentUserId = configuration?.currentUser?.id;

  const doctor = doctors.find((d) => d.user_id === currentUserId) ?? doctors[0] ?? null;
  const doctorId = doctor?.id ?? null;

  // يجب تعريف TABS هنا لأننا نستخدم localize
  const TABS = [
    {
      id: "overview",
      label: localize("DoctorPortal:Texts:Home"),
      icon: CalendarDays,
    },
    {
      id: "appointments",
      label: localize("DoctorPortal:Texts:Appointments"),
      icon: ClipboardList,
    },
    {
      id: "schedule",
      label: localize("DoctorPortal:Texts:AppointmentSchedule"),
      icon: CalendarCheck2,
    },
    {
      id: "workingHours",
      label: localize("DoctorPortal:Texts:WorkingHours", "أوقات العمل"),
      icon: Clock3,
    },
    {
      id: "profile",
      label: localize("DoctorPortal:Texts:MyProfile"),
      icon: UserRound,
    },
  ];

  const mine = useMemo(
    () =>
      appointments
        .filter((a) => a.doctor_id === doctorId)
        .sort((a, b) =>
          (a.appointment_date + a.appointment_time).localeCompare(
            b.appointment_date + b.appointment_time,
          ),
        ),
    [appointments, doctorId],
  );

  const todays = mine.filter((a) => a.appointment_date === today());

  const pending = mine.filter((a) => a.status === "pending");

  const upcoming = mine.filter(
    (a) => a.appointment_date >= today() && a.status !== "cancelled" && a.status !== "completed",
  );

  const patientName = (id) =>
    patients.find((p) => p.id === id)?.full_name ?? localize("DoctorPortal:Texts:Patient2");

  const patientPhone = (id) => patients.find((p) => p.id === id)?.phone ?? "—";

  const specialtyName = (id) =>
    specialties.find((specialty) => specialty.id === id)?.name ??
    localize("DoctorPortal:Texts:ServiceNotDefined");

  const filtered = mine.filter(
    (a) =>
      (status === "all" || a.status === status) && patientName(a.patient_id).includes(query.trim()),
  );

  const changeStatus = () => {
    toast.warning(
      localize(
        "DoctorPortal:Texts:StatusPendingEndpoint",
        "تغيير حالة الموعد لسه مش مربوط بالباك إند: مفيش Appointment endpoint، فمفيش أي تغيير اتحفظ.",
      ),
    );
  };

  if (!doctor) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
        {loading
          ? localize("DoctorPortal:Texts:Loading", "جارٍ تحميل البيانات...")
          : localize(
              "DoctorPortal:Texts:NoDoctorFileLinked",
              "مفيش ملف طبيب مربوط بالحساب ده. سجّل الطبيب من شاشة الأطباء الأول.",
            )}
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-medium text-primary">
            {localize("DoctorPortal:Texts:DoctorPortal")}
          </p>

          <h1 className="text-2xl font-bold">
            {localize("DoctorPortal:Texts:Hello")} {doctor.name}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {localize("DoctorPortal:Texts:FollowYourScheduleAndAppointmentRequests")}
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm">
          <Stethoscope className="h-4 w-4 text-primary" />
          {doctor.specialty || localize("DoctorPortal:Texts:Doctor")}
        </div>
      </div>

      <BackendPendingNotice
        title={localize(
          "DoctorPortal:Texts:AppointmentsPendingTitle",
          "جدول المواعيد بانتظار endpoint في الباك إند",
        )}
        message={localize(
          "DoctorPortal:Texts:AppointmentsPendingBody",
          "بوابة الطبيب بتقرأ بيانات المرضى والأطباء والتخصصات من الـ API الحقيقي. المواعيد لسه فاضية لأن DentalClinic_backend فيه Patients و Doctors و Specialties بس.",
        )}
        endpoints={["GET /api/app/appointment?DoctorId=&Date=", "PUT /api/app/appointment/{id}/status"]}
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border bg-card p-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm transition-colors ${
              tab === item.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === "overview" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              icon={CalendarDays}
              label={localize("DoctorPortal:Texts:TodaySAppointments")}
              value={todays.length}
              tone="primary"
            />

            <Stat
              icon={Clock3}
              label={localize("DoctorPortal:Texts:NewRequests")}
              value={pending.length}
              tone="warning"
            />

            <Stat
              icon={CalendarCheck2}
              label={localize("DoctorPortal:Texts:UpcomingAppointments")}
              value={upcoming.length}
              tone="success"
            />

            <Stat
              icon={Users}
              label={localize("DoctorPortal:Texts:TotalAppointments")}
              value={mine.length}
              tone="accent"
            />
          </div>

          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {localize("DoctorPortal:Texts:RequestsNeedingYourReview")}
                </h2>

                <p className="text-sm text-muted-foreground">
                  {localize("DoctorPortal:Texts:YouCanConfirmOrRejectTheRequest")}
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatus("pending");
                  setTab("appointments");
                }}
              >
                {localize("DoctorPortal:Texts:ViewRequests")}
              </Button>
            </div>

            {pending.length ? (
              <div className="space-y-3">
                {pending.slice(0, 4).map((a) => (
                  <AppointmentRow
                    key={a.id}
                    appointment={a}
                    patient={patientName(a.patient_id)}
                    phone={patientPhone(a.patient_id)}
                    service={specialtyName(a.service_id)}
                    onStatus={changeStatus}
                  />
                ))}
              </div>
            ) : (
              <Empty
                title={localize("DoctorPortal:Texts:NoPendingRequests")}
                detail={localize("DoctorPortal:Texts:NewBookingsWillAppearHere")}
              />
            )}
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">
              {localize("DoctorPortal:Texts:TodaySSchedule")}
            </h2>

            {todays.length ? (
              <div className="divide-y">
                {todays.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                    <span
                      className="w-16 rounded-lg bg-secondary px-2 py-1 text-center font-mono text-sm"
                      dir="ltr"
                    >
                      {a.appointment_time}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{patientName(a.patient_id)}</p>

                      <p className="text-xs text-muted-foreground">{specialtyName(a.service_id)}</p>
                    </div>

                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-5 text-center text-sm text-muted-foreground">
                {localize("DoctorPortal:Texts:NoAppointmentsRecordedToday")}
              </p>
            )}
          </section>
        </>
      )}

      {/* Appointments */}
      {tab === "appointments" && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">{localize("DoctorPortal:Texts:MyBookings")}</h2>

            <p className="text-sm text-muted-foreground">
              {localize("DoctorPortal:Texts:ReviewPatientDataAndUpdateTheStatusOfEachAppointment")}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-48 flex-1">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />

              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={localize("DoctorPortal:Texts:SearchByPatientName")}
                className="bg-card pr-9"
              />
            </div>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-10 rounded-xl border bg-card px-3 text-sm"
            >
              <option value="all">{localize("DoctorPortal:Texts:AllStatuses")}</option>

              {Object.entries(STATUS_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          {filtered.length ? (
            <div className="space-y-3">
              {filtered.map((a) => (
                <AppointmentRow
                  key={a.id}
                  appointment={a}
                  patient={patientName(a.patient_id)}
                  phone={patientPhone(a.patient_id)}
                  service={specialtyName(a.service_id)}
                  onStatus={changeStatus}
                />
              ))}
            </div>
          ) : (
            <Empty
              title={localize("DoctorPortal:Texts:NoMatchingBookings")}
              detail={localize("DoctorPortal:Texts:TryChangingSearchOrStatusFilter")}
            />
          )}
        </section>
      )}

      {/* Schedule */}
      {tab === "schedule" && (
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold">
              {localize("DoctorPortal:Texts:AppointmentSchedule")}
            </h2>

            <p className="text-sm text-muted-foreground">
              {localize("DoctorPortal:Texts:YourUpcomingAppointmentsSortedByDateAndTime")}
            </p>
          </div>

          {upcoming.length ? (
            <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/60 text-secondary-foreground">
                    <tr>
                      {[
                        localize("DoctorPortal:Texts:Date"),
                        localize("DoctorPortal:Texts:Time"),
                        localize("DoctorPortal:Texts:Patient"),
                        localize("DoctorPortal:Texts:Service"),
                        localize("DoctorPortal:Texts:Status"),
                      ].map((x) => (
                        <th key={x} className="px-4 py-3 text-right font-semibold">
                          {x}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {upcoming.map((a) => (
                      <tr key={a.id} className="border-t hover:bg-muted/40">
                        <td className="px-4 py-3">
                          {new Date(a.appointment_date + "T00:00:00").toLocaleDateString("ar-EG")}
                        </td>

                        <td className="px-4 py-3 font-mono" dir="ltr">
                          {a.appointment_time}
                        </td>

                        <td className="px-4 py-3 font-medium">{patientName(a.patient_id)}</td>

                        <td className="px-4 py-3">{specialtyName(a.service_id)}</td>

                        <td className="px-4 py-3">
                          <StatusBadge status={a.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <Empty
              title={localize("DoctorPortal:Texts:YourScheduleIsCurrentlyEmpty")}
              detail={localize("DoctorPortal:Texts:NoUpcomingAppointmentsRecorded")}
            />
          )}
        </section>
      )}

      {/* Working hours */}
      {tab === "workingHours" && <WorkingHoursCard doctorId={doctorId} />}

      {/* Profile */}
      {tab === "profile" && (
        <AccountProfileCard
          subtitleKey="DoctorPortal:Texts:DoctorSProfile"
          subtitleFallback="الملف الشخصي للطبيب"
          fallbackName={doctor.name}
          avatarUrl={doctor.avatar_url}
          AvatarIcon={Stethoscope}
          readOnlyFields={[
            {
              icon: Stethoscope,
              label: localize("DoctorPortal:Texts:Specialty", "التخصص"),
              value: doctor.specialty || localize("DoctorPortal:Texts:NotSpecified", "غير محدد"),
            },
            {
              icon: Check,
              label: localize("DoctorPortal:Texts:AccountStatus", "حالة الحساب"),
              value: doctor.active
                ? localize("DoctorPortal:Texts:Active", "نشط")
                : localize("DoctorPortal:Texts:Inactive", "غير نشط"),
            },
            {
              icon: UserRound,
              label: localize("DoctorPortal:Texts:ProfessionalSummary", "النبذة المهنية"),
              value:
                doctor.bio ||
                localize("DoctorPortal:Texts:NoOverviewHasBeenAddedYet", "لم تُضف نبذة بعد"),
              wide: true,
            },
          ]}
          readOnlyTitleKey="DoctorPortal:Texts:ClinicFileData"
          readOnlyTitleFallback="بيانات من ملف الطبيب"
          readOnlyHintKey="DoctorPortal:Texts:ClinicFileDataHint"
          readOnlyHintFallback="التخصص والنبذة المهنية تُدار من العيادة ولا يمكن تعديلها من هنا. إذا كنت تحتاج إلى تغييرها فتواصل مع الإدارة."
          noteKey="DoctorPortal:Texts:AccountProfileNote"
          noteFallback="تعديل الملف من هنا يغيّر بيانات حسابك: الاسم والبريد الإلكتروني ورقم الهاتف. التخصص والنبذة المهنية والصورة الشخصية تُدار من إدارة العيادة."
        />
      )}
    </div>
  );
}

// Statistics Card
function Stat({ icon: Icon, label, value, tone }) {
  const styles = {
    primary: "bg-primary/10 text-primary",
    warning: "bg-warning/15 text-warning",
    success: "bg-success/15 text-success",
    accent: "bg-accent text-accent-foreground",
  };

  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm">
      <span className={`grid h-12 w-12 place-items-center rounded-xl ${styles[tone]}`}>
        <Icon className="h-6 w-6" />
      </span>

      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

// Appointment Row
function AppointmentRow({ appointment: a, patient, phone, service, onStatus }) {
  // AppointmentRow Component يحتاج localize الخاص به
  const { localize, configuration } = useLocalization("DoctorPortal");

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-primary">
        <UserRound className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-semibold">{patient}</p>

        <p className="mt-0.5 text-xs text-muted-foreground">
          {service} • {a.appointment_date} • <span dir="ltr">{a.appointment_time}</span>
        </p>

        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <Phone className="h-3 w-3" />
          {phone}
        </p>
      </div>

      <StatusBadge status={a.status} />

      <div className="flex gap-1">
        {a.status === "pending" && (
          <>
            <Button size="sm" onClick={() => onStatus(a, "confirmed")}>
              <Check className="ml-1 h-4 w-4" />
              {localize("DoctorPortal:Texts:Confirmation")}
            </Button>

            <Button size="sm" variant="outline" onClick={() => onStatus(a, "cancelled")}>
              <X className="ml-1 h-4 w-4" />
              {localize("DoctorPortal:Texts:Reject")}
            </Button>
          </>
        )}

        {a.status === "confirmed" && (
          <Button size="sm" variant="outline" onClick={() => onStatus(a, "completed")}>
            <CheckCheck className="ml-1 h-4 w-4" />
            {localize("DoctorPortal:Texts:CompleteVisit")}
          </Button>
        )}
      </div>
    </div>
  );
}

// Form Field
function Field({ label, children }) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

// Empty State
function Empty({ title, detail }) {
  return (
    <div className="rounded-2xl border border-dashed px-5 py-10 text-center">
      <CalendarDays className="mx-auto mb-3 h-8 w-8 text-muted-foreground/60" />

      <p className="font-semibold">{title}</p>

      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
    </div>
  );
}
