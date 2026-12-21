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
  Mail,
  Camera,
  Pencil,
  Save,
} from "lucide-react";
import { toast } from "sonner";

import { db, useTable } from "@/lib/mock-db";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { STATUS_LABELS } from "@/lib/labels";
import { compressProfileImage } from "@/lib/profile-image";
import { useLocalization } from "@/context/LocalizationContext";

const DOCTOR_ID = "d1";

const today = () => {
  const d = new Date();

  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
};

export default function DoctorPortalPage() {
  const { localize } = useLocalization("DoctorPortal");

  const [tab, setTab] = useState("overview");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    specialty: "",
    phone: "",
    email: "",
    bio: "",
    avatar_url: "",
  });

  const doctors = useTable("doctors");
  const patients = useTable("patients");
  const services = useTable("services");
  const appointments = useTable("appointments");

  const doctor = doctors.find((d) => d.id === DOCTOR_ID) ?? doctors[0];
  const doctorId = doctor?.id ?? DOCTOR_ID;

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

  const serviceName = (id) =>
    services.find((s) => s.id === id)?.name ?? localize("DoctorPortal:Texts:ServiceNotDefined");

  const startProfileEdit = () => {
    if (!doctor) return;

    setProfileForm({
      name: doctor.name || "",
      specialty: doctor.specialty || "",
      phone: doctor.phone || "",
      email: doctor.email || "",
      bio: doctor.bio || "",
      avatar_url: doctor.avatar_url || "",
    });

    setEditingProfile(true);
  };

  const saveProfile = () => {
    if (!doctor) return;

    if (!profileForm.name.trim() || !profileForm.phone.trim()) {
      toast.error(localize("DoctorPortal:Texts:NameAndPhoneNumberAreRequired"));
      return;
    }

    db.update("doctors", doctorId, {
      name: profileForm.name.trim(),
      specialty: profileForm.specialty.trim(),
      phone: profileForm.phone.trim(),
      email: profileForm.email.trim(),
      bio: profileForm.bio.trim(),
      avatar_url: profileForm.avatar_url,
    });

    setEditingProfile(false);

    toast.success(localize("DoctorPortal:Texts:TheProfessionalFileHasBeenSaved"));
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const avatar_url = await compressProfileImage(file);

      setProfileForm((current) => ({
        ...current,
        avatar_url,
      }));
    } catch (error) {
      toast.error(error.message || localize("DoctorPortal:Texts:UnableToUploadTheImage"));
    }

    event.target.value = "";
  };

  const filtered = mine.filter(
    (a) =>
      (status === "all" || a.status === status) && patientName(a.patient_id).includes(query.trim()),
  );

  const changeStatus = (appointment, next) => {
    db.update("appointments", appointment.id, {
      status: next,
    });

    toast.success(
      next === "confirmed"
        ? localize("DoctorPortal:Texts:TheBookingHasBeenConfirmed")
        : next === "cancelled"
          ? localize("DoctorPortal:Texts:BookingHasBeenRejected")
          : localize("DoctorPortal:Texts:TheAppointmentStatusHasBeenUpdated"),
    );
  };

  if (!doctor) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
        {localize("DoctorPortal:Texts:NoDemoDoctorDataToDisplayThePortal")}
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
                    service={serviceName(a.service_id)}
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

                      <p className="text-xs text-muted-foreground">{serviceName(a.service_id)}</p>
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
                  service={serviceName(a.service_id)}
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

                        <td className="px-4 py-3">{serviceName(a.service_id)}</td>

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

      {/* Profile */}
      {tab === "profile" && (
        <section className="max-w-3xl rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10 text-primary">
                {(editingProfile ? profileForm.avatar_url : doctor.avatar_url) ? (
                  <img
                    src={editingProfile ? profileForm.avatar_url : doctor.avatar_url}
                    alt={localize("DoctorPortal:Texts:DoctorSPersonalPhoto")}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Stethoscope className="h-9 w-9" />
                )}
              </div>

              <div>
                <h2 className="text-xl font-bold">{doctor.name}</h2>

                <p className="text-sm text-muted-foreground">
                  {localize("DoctorPortal:Texts:DoctorSProfile")}
                </p>
              </div>
            </div>

            {!editingProfile ? (
              <Button onClick={startProfileEdit}>
                <Pencil className="ml-2 h-4 w-4" />
                {localize("DoctorPortal:Texts:EditFile")}
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditingProfile(false)}>
                  {localize("DoctorPortal:Texts:Cancel")}
                </Button>

                <Button onClick={saveProfile}>
                  <Save className="ml-1 h-4 w-4" />
                  {localize("DoctorPortal:Texts:SaveChanges")}
                </Button>
              </div>
            )}
          </div>

          {editingProfile ? (
            <>
              <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl bg-secondary/50 p-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-medium hover:bg-muted">
                  <Camera className="h-4 w-4 text-primary" />

                  {localize("DoctorPortal:Texts:SelectProfilePicture")}

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </label>

                <span className="text-xs text-muted-foreground">
                  {localize(
                    "DoctorPortal:Texts:JPGPNGOrWebPMaximum5MBTheImageWillBeResizedAutomatically",
                  )}
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={localize("DoctorPortal:Texts:FullName")}>
                  <Input
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        name: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label={localize("DoctorPortal:Texts:Specialty")}>
                  <Input
                    value={profileForm.specialty}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        specialty: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label={localize("DoctorPortal:Texts:PhoneNumber")}>
                  <Input
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        phone: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label={localize("DoctorPortal:Texts:Email")}>
                  <Input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        email: e.target.value,
                      })
                    }
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label={localize("DoctorPortal:Texts:ProfessionalSummary")}>
                    <textarea
                      rows={4}
                      value={profileForm.bio}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          bio: e.target.value,
                        })
                      }
                      placeholder={localize(
                        "DoctorPortal:Texts:WriteABriefAboutYourExpertiseAndFieldsOfWork",
                      )}
                      className="w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                  </Field>
                </div>
              </div>
            </>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <Info
                icon={Stethoscope}
                label={localize("DoctorPortal:Texts:Specialty")}
                value={doctor.specialty || localize("DoctorPortal:Texts:NotSpecified")}
              />

              <Info
                icon={Phone}
                label={localize("DoctorPortal:Texts:ContactNumber")}
                value={doctor.phone || localize("DoctorPortal:Texts:NotRegistered")}
              />

              <Info
                icon={Mail}
                label={localize("DoctorPortal:Texts:Email")}
                value={doctor.email || localize("DoctorPortal:Texts:NotRegistered")}
              />

              <Info
                icon={CalendarDays}
                label={localize("DoctorPortal:Texts:AccountStatus")}
                value={
                  doctor.active
                    ? localize("DoctorPortal:Texts:Active")
                    : localize("DoctorPortal:Texts:Inactive")
                }
              />

              <div className="sm:col-span-2">
                <Info
                  icon={UserRound}
                  label={localize("DoctorPortal:Texts:ProfessionalSummary")}
                  value={doctor.bio || localize("DoctorPortal:Texts:NoOverviewHasBeenAddedYet")}
                />
              </div>
            </div>
          )}

          <p className="mt-6 rounded-xl bg-secondary/60 p-3 text-xs leading-6 text-muted-foreground">
            {localize(
              "DoctorPortal:Texts:YouCanEditYourProfessionalDetailsAndProfilePictureThisDataWillBeSyncedWithYourAccountWhenTheBackendIsConnected",
            )}
          </p>
        </section>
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
  const { localize } = useLocalization("DoctorPortal");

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

// Information Item
function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="rounded-lg bg-secondary p-2 text-primary">
        <Icon className="h-4 w-4" />
      </span>

      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 text-sm font-medium">{value}</p>
      </div>
    </div>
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
