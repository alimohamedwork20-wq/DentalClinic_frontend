import { useCallback, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  UserRound,
  Stethoscope,
  ClipboardList,
  Plus,
  ArrowUpLeft,
  MapPin,
  HeartPulse,
} from "lucide-react";
import { toast } from "sonner";

import { useClinicData } from "@/hooks/useClinicData";
import SlotPicker from "./components/SlotPicker";
import { StatusBadge } from "@/components/StatusBadge";
import BackendPendingNotice from "@/components/shared/BackendPendingNotice";
import AccountProfileCard from "@/components/shared/AccountProfileCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money } from "@/lib/labels";
import { useLocalization } from "@/context/LocalizationContext";

const today = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

export default function PatientPortalPage() {
  const { localize, configuration } = useLocalization("PatientPortal");

  const TABS = [
    {
      id: "overview",
      label: localize("PatientPortal:Texts:Home"),
      icon: CalendarDays,
    },
    {
      id: "appointments",
      label: localize("PatientPortal:Texts:MyAppointments"),
      icon: ClipboardList,
    },
    {
      id: "book",
      label: localize("PatientPortal:Texts:BookAppointment"),
      icon: Plus,
    },
    {
      id: "profile",
      label: localize("PatientPortal:Texts:MyProfile"),
      icon: UserRound,
    },
  ];

  const { patients, doctors, specialties, loading } = useClinicData();

  // Appointments and visits have no backend endpoint yet (no Appointment or
  // Visit entity in DentalClinic_backend), so they stay empty until it exists.
  const appointments = [];
  const visits = [];

  const currentUserId = configuration?.currentUser?.id;

  const patient =
    patients.find((item) => item.user_id === currentUserId) ?? patients[0] ?? null;

  const patientId = patient?.id ?? null;

  const [tab, setTab] = useState("overview");
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    doctor_id: "",
    service_id: "",
    appointment_date: today(),
    appointment_time: "",
    notes: "",
  });

  const genderLabel = (value) =>
    value === 1 || value === "ذكر" || value === "Male"
      ? localize("PatientPortal:Texts:Male", "ذكر")
      : value === 2 || value === "أنثى" || value === "Female"
        ? localize("PatientPortal:Texts:Female", "أنثى")
        : localize("PatientPortal:Texts:NotSpecified", "غير محدد");

  const mine = useMemo(
    () =>
      appointments
        .filter((appointment) => appointment.patient_id === patientId)
        .sort((a, b) =>
          (a.appointment_date + a.appointment_time).localeCompare(
            b.appointment_date + b.appointment_time,
          ),
        ),
    [appointments, patientId],
  );

  const upcoming = mine.filter(
    (appointment) =>
      appointment.appointment_date >= today() &&
      appointment.status !== "cancelled" &&
      appointment.status !== "completed",
  );

  const myVisits = visits
    .filter((visit) => visit.patient_id === patientId)
    .sort((a, b) => b.visit_date.localeCompare(a.visit_date));

  const doctorName = (id) =>
    doctors.find((doctor) => doctor.id === id)?.name ??
    localize("PatientPortal:Texts:TheDoctorWillBeAssigned");

  const specialtyName = (id) =>
    specialties.find((specialty) => specialty.id === id)?.name ??
    localize("PatientPortal:Texts:ServiceNotDefined");

  const pickSlot = useCallback((time) => {
    setForm((previous) => ({ ...previous, appointment_time: time }));
  }, []);

  const book = () => {
    if (!form.service_id || !form.appointment_date) {
      toast.error(localize("PatientPortal:Texts:SelectServiceDateAndTimeFirst"));
      return;
    }

    if (!form.doctor_id) {
      toast.error(
        localize(
          "PatientPortal:Texts:PickDoctorFirst",
          "اختار الدكتور الأول عشان تظهر المواعيد المتاحة.",
        ),
      );
      return;
    }

    if (!form.appointment_time) {
      toast.error(
        localize(
          "PatientPortal:Texts:PickATimeFromTheList",
          "اختار معاد من المواعيد المتاحة.",
        ),
      );
      return;
    }

    if (form.appointment_date < today()) {
      toast.error(localize("PatientPortal:Texts:YouCannotSelectAPastDate"));
      return;
    }

    toast.warning(
      localize(
        "PatientPortal:Texts:BookingPendingEndpoint",
        "الحجز لسه مش مربوط بالباك إند: مفيش Appointment entity ولا endpoint، فمفيش أي حجز اتحفظ.",
      ),
    );
  };

  const visibleAppointments = mine.filter(
    (appointment) => filter === "all" || appointment.status === filter,
  );

  if (!patient) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
        {loading
          ? localize("PatientPortal:Texts:Loading", "جارٍ تحميل البيانات...")
          : localize(
              "PatientPortal:Texts:NoPatientFileLinked",
              "مفيش ملف مريض مربوط بالحساب ده. سجّل المريض من شاشة المرضى الأول.",
            )}
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-sm font-medium text-primary">
            {localize("PatientPortal:Texts:PatientPortal")}
          </p>

          <h1 className="text-2xl font-bold">
            {localize("PatientPortal:Texts:Hello")} {patient.full_name}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {localize("PatientPortal:Texts:FollowYourMedicalAppointmentsAndServicesFromOnePlace")}
          </p>
        </div>

        <Button onClick={() => setTab("book")}>
          <Plus className="ml-2 h-4 w-4" />
          {localize("PatientPortal:Texts:BookANewAppointment")}
        </Button>
      </div>

      <BackendPendingNotice
        title={localize(
          "PatientPortal:Texts:AppointmentsPendingTitle",
          "المواعيد والزيارات بانتظار endpoints في الباك إند",
        )}
        message={localize(
          "PatientPortal:Texts:AppointmentsPendingBody",
          "بوابة المريض بتقرأ بيانات المرضى والأطباء والتخصصات من الـ API الحقيقي. الحجز وقائمة المواعيد والزيارات لسه فاضيين لأن DentalClinic_backend فيه Patients و Doctors و Specialties بس.",
        )}
        endpoints={["GET/POST /api/app/appointment", "GET /api/app/visit?PatientId="]}
      />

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

      {tab === "overview" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              icon={CalendarDays}
              label={localize("PatientPortal:Texts:UpcomingAppointments")}
              value={upcoming.length}
              tone="primary"
            />

            <Stat
              icon={Clock3}
              label={localize("PatientPortal:Texts:RequestsPendingConfirmation")}
              value={mine.filter((a) => a.status === "pending").length}
              tone="warning"
            />

            <Stat
              icon={HeartPulse}
              label={localize("PatientPortal:Texts:PreviousVisits")}
              value={myVisits.length}
              tone="success"
            />

            <Stat
              icon={ClipboardList}
              label={localize("PatientPortal:Texts:TotalAppointments")}
              value={mine.length}
              tone="accent"
            />
          </div>

          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">
                  {localize("PatientPortal:Texts:YourNextAppointment")}
                </h2>

                <p className="text-sm text-muted-foreground">
                  {localize("PatientPortal:Texts:DetailsOfYourUpcomingVisit")}
                </p>
              </div>

              <Button variant="outline" size="sm" onClick={() => setTab("appointments")}>
                {localize("PatientPortal:Texts:AllMyAppointments")}
                <ArrowUpLeft className="mr-1 h-4 w-4" />
              </Button>
            </div>

            {upcoming[0] ? (
              <AppointmentCard
                appointment={upcoming[0]}
                doctor={doctorName(upcoming[0].doctor_id)}
                service={specialtyName(upcoming[0].service_id)}
              />
            ) : (
              <Empty
                title={localize("PatientPortal:Texts:NoUpcomingAppointment")}
                detail={localize("PatientPortal:Texts:YouCanBookANewAppointmentAtAnyTime")}
                action={() => setTab("book")}
                actionLabel={localize("PatientPortal:Texts:BookAppointment")}
              />
            )}
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold">
              {localize("PatientPortal:Texts:RecentVisits")}
            </h2>

            {myVisits.length ? (
              <div className="divide-y">
                {myVisits.slice(0, 3).map((visit) => (
                  <div
                    key={visit.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-medium">{specialtyName(visit.specialty_id)}</p>

                      <p className="text-xs text-muted-foreground">
                        {visit.diagnosis || localize("PatientPortal:Texts:NoDiagnosisRecorded")}
                        {" • "}
                        {visit.visit_date}
                      </p>
                    </div>

                    <span className="font-semibold text-primary">{money(visit.cost)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="py-5 text-center text-sm text-muted-foreground">
                {localize("PatientPortal:Texts:NoVisitsRecordedYet")}
              </p>
            )}
          </section>
        </>
      )}

      {tab === "appointments" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                {localize("PatientPortal:Texts:MyAppointmentsAndBookings")}
              </h2>

              <p className="text-sm text-muted-foreground">
                {localize("PatientPortal:Texts:ReviewTheStatusOfEachBookingRequestAndItsDetails")}
              </p>
            </div>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="h-10 rounded-xl border bg-card px-3 text-sm"
            >
              <option value="all">{localize("PatientPortal:Texts:AllStatuses")}</option>

              {Object.entries({
                pending: localize("PatientPortal:Texts:WaitingForConfirmation"),
                confirmed: localize("PatientPortal:Texts:Confirmed"),
                completed: localize("PatientPortal:Texts:Completed"),
                cancelled: localize("PatientPortal:Texts:Cancelled"),
              }).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {visibleAppointments.length ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {visibleAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  doctor={doctorName(appointment.doctor_id)}
                  service={specialtyName(appointment.specialty_id)}
                />
              ))}
            </div>
          ) : (
            <Empty
              title={localize("PatientPortal:Texts:NoBookingsHere")}
              detail={localize(
                "PatientPortal:Texts:WhenYouBookAnAppointmentItWillAppearInThisList",
              )}
              action={() => setTab("book")}
              actionLabel={localize("PatientPortal:Texts:BookAppointment")}
            />
          )}
        </section>
      )}

      {tab === "book" && (
        <section className="mx-auto max-w-3xl rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-xl font-bold">
              {localize("PatientPortal:Texts:BookYourAppointment")}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {localize(
                "PatientPortal:Texts:FillInTheFollowingDataToSubmitAClinicAppointmentRequest",
              )}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={localize("PatientPortal:Texts:RequiredService")}>
              <select
                value={form.service_id}
                onChange={(event) => setForm({ ...form, service_id: event.target.value })}
                className="h-11 w-full rounded-xl border bg-background px-3 text-sm"
              >
                <option value="">{localize("PatientPortal:Texts:SelectService")}</option>

                {specialties.map((specialty) => (
                  <option key={specialty.id} value={specialty.id}>
                    {specialty.name} — {money(specialty.price)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={localize("PatientPortal:Texts:PreferredDoctor")}>
              <select
                value={form.doctor_id}
                onChange={(event) => setForm({ ...form, doctor_id: event.target.value })}
                className="h-11 w-full rounded-xl border bg-background px-3 text-sm"
              >
                <option value="">{localize("PatientPortal:Texts:AvailableDoctor")}</option>

                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name} — {doctor.specialty}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={localize("PatientPortal:Texts:Date")}>
              <Input
                type="date"
                min={today()}
                value={form.appointment_date}
                onChange={(event) => setForm({ ...form, appointment_date: event.target.value })}
              />
            </Field>

            <div className="space-y-2 sm:col-span-2">
              <p className="text-sm font-medium">
                {localize("PatientPortal:Texts:AvailableSlots", "المواعيد المتاحة")}
              </p>

              <SlotPicker
                doctorId={form.doctor_id}
                date={form.appointment_date}
                value={form.appointment_time}
                onChange={pickSlot}
              />
            </div>

            <div className="sm:col-span-2">
              <Field label={localize("PatientPortal:Texts:AdditionalNotes")}>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(event) => setForm({ ...form, notes: event.target.value })}
                  placeholder={localize(
                    "PatientPortal:Texts:WriteAnyDetailsToHelpUsPrepareYourVisit",
                  )}
                  className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </Field>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => setTab("overview")}>
              {localize("PatientPortal:Texts:Cancel")}
            </Button>

            <Button onClick={book}>{localize("PatientPortal:Texts:SubmitBookingRequest")}</Button>
          </div>
        </section>
      )}

      {tab === "profile" && (
        <AccountProfileCard
          subtitleKey="PatientPortal:Texts:PatientProfile"
          subtitleFallback="الملف الشخصي للمريض"
          fallbackName={patient.full_name}
          avatarUrl={patient.avatar_url}
          AvatarIcon={UserRound}
          readOnlyFields={[
            {
              icon: UserRound,
              label: localize("PatientPortal:Texts:Type", "النوع"),
              value: genderLabel(patient.gender),
            },
            {
              icon: CalendarDays,
              label: localize("PatientPortal:Texts:DateOfBirth", "تاريخ الميلاد"),
              value:
                patient.birth_date || localize("PatientPortal:Texts:NotRegistered", "غير مسجل"),
            },
            {
              icon: MapPin,
              label: localize("PatientPortal:Texts:Address", "العنوان"),
              value: patient.address || localize("PatientPortal:Texts:NotRegistered", "غير مسجل"),
            },
            {
              icon: HeartPulse,
              label: localize("PatientPortal:Texts:MedicalNotes", "الملاحظات الطبية"),
              value:
                patient.medical_notes ||
                localize("PatientPortal:Texts:NoNotesRecorded", "لا توجد ملاحظات"),
              wide: true,
            },
          ]}
          readOnlyTitleKey="PatientPortal:Texts:ClinicFileData"
          readOnlyTitleFallback="بيانات من ملف العيادة"
          readOnlyHintKey="PatientPortal:Texts:ClinicFileDataHint"
          readOnlyHintFallback="هذه البيانات تُدار من العيادة ولا يمكن تعديلها من هنا. إذا كان فيها خطأ فتواصل مع الاستقبال."
          noteKey="PatientPortal:Texts:AccountProfileNote"
          noteFallback="تعديل الملف من هنا يغيّر بيانات حسابك: الاسم والبريد الإلكتروني ورقم الهاتف. الصورة الشخصية والنوع وتاريخ الميلاد والعنوان والملاحظات الطبية تُدار من العيادة."
        />
      )}
    </div>
  );
}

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

function Field({ label, children }) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

function AppointmentCard({ appointment, doctor, service }) {
  const date = new Date(appointment.appointment_date + "T00:00:00").toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-xl border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{service}</p>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
        <span className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" />
          {date}
        </span>

        <span className="flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-primary" />
          {appointment.appointment_time}
        </span>

        <span className="flex items-center gap-2">
          <Stethoscope className="h-4 w-4 text-primary" />
          {doctor}
        </span>
      </div>

      {appointment.notes && (
        <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">{appointment.notes}</p>
      )}
    </div>
  );
}

function Empty({ title, detail, action, actionLabel }) {
  return (
    <div className="rounded-2xl border border-dashed bg-card px-5 py-10 text-center">
      <CalendarDays className="mx-auto mb-3 h-8 w-8 text-muted-foreground/60" />

      <p className="font-semibold">{title}</p>

      <p className="mb-4 mt-1 text-sm text-muted-foreground">{detail}</p>

      {action && (
        <Button variant="outline" onClick={action}>
          <Plus className="ml-2 h-4 w-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
