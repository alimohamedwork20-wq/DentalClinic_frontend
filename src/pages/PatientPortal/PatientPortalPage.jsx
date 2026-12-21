import { useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  UserRound,
  Stethoscope,
  ClipboardList,
  Plus,
  ArrowUpLeft,
  Phone,
  Mail,
  MapPin,
  HeartPulse,
  Camera,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { db, useTable } from "@/lib/mock-db";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { money } from "@/lib/labels";
import { compressProfileImage } from "@/lib/profile-image";
import { useLocalization } from "@/context/LocalizationContext";

const PATIENT_ID = "p1";

const today = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

export default function PatientPortalPage() {
  const { localize } = useLocalization("PatientPortal");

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

  const patients = useTable("patients");
  const doctors = useTable("doctors");
  const services = useTable("services");
  const appointments = useTable("appointments");
  const visits = useTable("visits");

  const patient = patients.find((item) => item.id === PATIENT_ID) ?? patients[0];

  const patientId = patient?.id ?? PATIENT_ID;

  const [tab, setTab] = useState("overview");
  const [filter, setFilter] = useState("all");
  const [editingProfile, setEditingProfile] = useState(false);

  const [form, setForm] = useState({
    doctor_id: "",
    service_id: "",
    appointment_date: today(),
    appointment_time: "10:00",
    notes: "",
  });

  const [profileForm, setProfileForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    gender: "",
    birth_date: "",
    address: "",
    avatar_url: "",
  });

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

  const serviceName = (id) =>
    services.find((service) => service.id === id)?.name ??
    localize("PatientPortal:Texts:ServiceNotDefined");

  const startProfileEdit = () => {
    if (!patient) return;

    setProfileForm({
      full_name: patient.full_name || "",
      phone: patient.phone || "",
      email: patient.email || "",
      gender: patient.gender || "",
      birth_date: patient.birth_date || "",
      address: patient.address || "",
      avatar_url: patient.avatar_url || "",
    });

    setEditingProfile(true);
  };

  const saveProfile = () => {
    if (!patient) return;

    if (!profileForm.full_name.trim() || !profileForm.phone.trim()) {
      toast.error(localize("PatientPortal:Texts:NameAndPhoneNumberAreRequired"));
      return;
    }

    db.update("patients", patientId, {
      full_name: profileForm.full_name.trim(),
      phone: profileForm.phone.trim(),
      email: profileForm.email.trim(),
      gender: profileForm.gender,
      birth_date: profileForm.birth_date,
      address: profileForm.address.trim(),
      avatar_url: profileForm.avatar_url,
    });

    setEditingProfile(false);

    toast.success(localize("PatientPortal:Texts:YourPersonalDataHasBeenSaved"));
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const avatarUrl = await compressProfileImage(file);

      setProfileForm((current) => ({
        ...current,
        avatar_url: avatarUrl,
      }));
    } catch (error) {
      toast.error(error.message || localize("PatientPortal:Texts:UnableToUploadTheImage"));
    }

    event.target.value = "";
  };

  const book = () => {
    if (!form.service_id || !form.appointment_date || !form.appointment_time) {
      toast.error(localize("PatientPortal:Texts:SelectServiceDateAndTimeFirst"));
      return;
    }

    if (form.appointment_date < today()) {
      toast.error(localize("PatientPortal:Texts:YouCannotSelectAPastDate"));
      return;
    }

    db.create("appointments", {
      patient_id: patientId,
      doctor_id: form.doctor_id || undefined,
      service_id: form.service_id,
      appointment_date: form.appointment_date,
      appointment_time: form.appointment_time,
      status: "pending",
      notes: form.notes,
    });

    setForm({
      doctor_id: "",
      service_id: "",
      appointment_date: today(),
      appointment_time: "10:00",
      notes: "",
    });

    setTab("appointments");

    toast.success(
      localize("PatientPortal:Texts:TheBookingRequestHasBeenSentAwaitingClinicConfirmation"),
    );
  };

  const visibleAppointments = mine.filter(
    (appointment) => filter === "all" || appointment.status === filter,
  );

  if (!patient) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
        {localize("PatientPortal:Texts:NoDemoPatientDataToDisplayThePortal")}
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
                service={serviceName(upcoming[0].service_id)}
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
                      <p className="font-medium">{serviceName(visit.service_id)}</p>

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
                  service={serviceName(appointment.service_id)}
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

                {services
                  .filter((service) => service.active)
                  .map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} — {money(service.price)}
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

                {doctors
                  .filter((doctor) => doctor.active)
                  .map((doctor) => (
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

            <Field label={localize("PatientPortal:Texts:Time")}>
              <Input
                type="time"
                value={form.appointment_time}
                onChange={(event) => setForm({ ...form, appointment_time: event.target.value })}
              />
            </Field>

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
        <section className="max-w-3xl rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10 text-primary">
                {(editingProfile ? profileForm.avatar_url : patient.avatar_url) ? (
                  <img
                    src={editingProfile ? profileForm.avatar_url : patient.avatar_url}
                    alt={localize("PatientPortal:Texts:PatientSPersonalPhoto")}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound className="h-9 w-9" />
                )}
              </div>

              <div>
                <h2 className="text-xl font-bold">{patient.full_name}</h2>
                <p className="text-sm text-muted-foreground">
                  {localize("PatientPortal:Texts:PatientProfile")}
                </p>
              </div>
            </div>

            {!editingProfile ? (
              <Button onClick={startProfileEdit}>
                <Pencil className="ml-2 h-4 w-4" />
                {localize("PatientPortal:Texts:EditFile")}
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setEditingProfile(false)}>
                  <X className="ml-1 h-4 w-4" />
                  {localize("PatientPortal:Texts:Cancel")}
                </Button>

                <Button onClick={saveProfile}>
                  <Save className="ml-1 h-4 w-4" />
                  {localize("PatientPortal:Texts:SaveChanges")}
                </Button>
              </div>
            )}
          </div>

          {editingProfile ? (
            <>
              <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl bg-secondary/50 p-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-medium hover:bg-muted">
                  <Camera className="h-4 w-4 text-primary" />
                  {localize("PatientPortal:Texts:SelectProfilePicture")}

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </label>

                <span className="text-xs text-muted-foreground">
                  {localize(
                    "PatientPortal:Texts:JPGPNGOrWebPMaximum5MBTheImageWillBeResizedAutomatically",
                  )}
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={localize("PatientPortal:Texts:FullName")}>
                  <Input
                    value={profileForm.full_name}
                    onChange={(event) =>
                      setProfileForm({
                        ...profileForm,
                        full_name: event.target.value,
                      })
                    }
                  />
                </Field>

                <Field label={localize("PatientPortal:Texts:PhoneNumber")}>
                  <Input
                    value={profileForm.phone}
                    onChange={(event) =>
                      setProfileForm({
                        ...profileForm,
                        phone: event.target.value,
                      })
                    }
                  />
                </Field>

                <Field label={localize("PatientPortal:Texts:Email")}>
                  <Input
                    type="email"
                    value={profileForm.email}
                    onChange={(event) =>
                      setProfileForm({
                        ...profileForm,
                        email: event.target.value,
                      })
                    }
                  />
                </Field>

                <Field label={localize("PatientPortal:Texts:Type")}>
                  <select
                    value={profileForm.gender}
                    onChange={(event) =>
                      setProfileForm({
                        ...profileForm,
                        gender: event.target.value,
                      })
                    }
                    className="h-10 w-full rounded-xl border bg-background px-3 text-sm"
                  >
                    <option value="">{localize("PatientPortal:Texts:NotSpecified")}</option>
                    <option value="Male">{localize("PatientPortal:Texts:Male")}</option>
                    <option value="Female">{localize("PatientPortal:Texts:Female")}</option>
                  </select>
                </Field>

                <Field label={localize("PatientPortal:Texts:DateOfBirth")}>
                  <Input
                    type="date"
                    value={profileForm.birth_date}
                    onChange={(event) =>
                      setProfileForm({
                        ...profileForm,
                        birth_date: event.target.value,
                      })
                    }
                  />
                </Field>

                <Field label={localize("PatientPortal:Texts:Address")}>
                  <Input
                    value={profileForm.address}
                    onChange={(event) =>
                      setProfileForm({
                        ...profileForm,
                        address: event.target.value,
                      })
                    }
                  />
                </Field>
              </div>
            </>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <Info
                icon={Phone}
                label={localize("PatientPortal:Texts:PhoneNumber")}
                value={patient.phone}
              />

              <Info
                icon={Mail}
                label={localize("PatientPortal:Texts:Email")}
                value={patient.email || localize("PatientPortal:Texts:NotRegistered")}
              />

              <Info
                icon={UserRound}
                label={localize("PatientPortal:Texts:Type")}
                value={
                  patient.gender
                    ? localize(`PatientPortal:Texts:${patient.gender}`)
                    : localize("PatientPortal:Texts:NotSpecified")
                }
              />

              <Info
                icon={CalendarDays}
                label={localize("PatientPortal:Texts:DateOfBirth")}
                value={patient.birth_date || localize("PatientPortal:Texts:NotRegistered")}
              />

              <Info
                icon={MapPin}
                label={localize("PatientPortal:Texts:Address")}
                value={patient.address || localize("PatientPortal:Texts:NotRegistered")}
              />

              <Info
                icon={HeartPulse}
                label={localize("PatientPortal:Texts:MedicalNotes")}
                value={patient.medical_notes || localize("PatientPortal:Texts:NoNotesRecorded")}
              />
            </div>
          )}

          <p className="mt-6 rounded-xl bg-secondary/60 p-3 text-xs leading-6 text-muted-foreground">
            {localize(
              "PatientPortal:Texts:YouCanEditContactDetailsAndProfilePictureMedicalNotesRemainInTheMedicalRecordAndAreManagedByTheClinic",
            )}
          </p>
        </section>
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
