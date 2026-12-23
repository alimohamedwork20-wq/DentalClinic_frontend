import { Fragment, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, CheckCheck, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { useClinicData } from "@/hooks/useClinicData";
import { StatusBadge } from "@/components/StatusBadge";
import BackendPendingNotice from "@/components/shared/BackendPendingNotice";
import { Button } from "@/components/ui/button";
import { STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import CreateAppointmentModal from "@/pages/Appointments/CreateAppointmentModal";
import EditAppointmentModal from "@/pages/Appointments/EditAppointmentModal";
import { useLocalization } from "@/context/LocalizationContext";

// DentalClinic_backend has no Appointment entity and no appointments endpoint
// yet, so there is nothing to list or to save. The page keeps its UI and reads
// the real patients / doctors / specialties from the API; listing and saving
// stay blocked and say why. Flip this to true and swap `appointments` for the
// API call once the endpoint exists. Nothing is stored in the browser.
const APPOINTMENTS_ENDPOINT_READY = false;

const ENDPOINTS = [
  "Appointment entity + IAppointmentAppService",
  "GET  /api/app/appointment?FromDate=&ToDate=&Status=",
  "POST /api/app/appointment",
  "PUT  /api/app/appointment/{id}",
  "PUT  /api/app/appointment/{id}/status",
];

export default function AppointmentsPage() {
  const { localize } = useLocalization("Appointments");
  const { patients, doctors, specialties, loading, errors, reload } = useClinicData();

  const RANGES = [
    { v: "today", l: localize("Appointments:Texts:Day", "اليوم") },
    { v: "upcoming", l: localize("Appointments:Texts:Upcoming", "القادمة") },
    { v: "past", l: localize("Appointments:Texts:Previous", "السابقة") },
    { v: "all", l: localize("Appointments:Texts:All", "الكل") },
  ];

  // No endpoint yet: always empty, never fake rows.
  const appointments = useMemo(() => [], []);

  const patientOptions = patients.map((p) => ({ value: p.id, label: p.full_name }));
  const doctorOptions = doctors.map((d) => ({ value: d.id, label: d.name }));
  const specialtyOptions = specialties.map((s) => ({ value: s.id, label: s.name }));

  const [range, setRange] = useState("upcoming");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const lbl = (options, id) => options.find((item) => item.value === id)?.label ?? "—";

  const FormModal = editing ? EditAppointmentModal : CreateAppointmentModal;

  const groups = useMemo(() => {
    const currentDate = today();

    const list = appointments
      .filter((appointment) =>
        range === "today"
          ? appointment.appointment_date === currentDate
          : range === "upcoming"
            ? appointment.appointment_date >= currentDate
            : range === "past"
              ? appointment.appointment_date < currentDate
              : true,
      )
      .filter((appointment) => !status || appointment.status === status)
      .sort((a, b) =>
        (a.appointment_date + a.appointment_time).localeCompare(
          b.appointment_date + b.appointment_time,
        ),
      );

    if (range === "past") {
      list.reverse();
    }

    const groupedAppointments = new Map();

    list.forEach((appointment) => {
      groupedAppointments.set(appointment.appointment_date, [
        ...(groupedAppointments.get(appointment.appointment_date) ?? []),
        appointment,
      ]);
    });

    return [...groupedAppointments.entries()];
  }, [appointments, range, status]);

  const fields = [
    {
      name: "patient_id",
      label: localize("Appointments:Texts:Patient", "المريض"),
      type: "select",
      options: patientOptions,
      required: true,
    },
    {
      name: "specialty_id",
      label: localize("Appointments:Texts:Service", "الخدمة"),
      type: "select",
      options: specialtyOptions,
    },
    {
      name: "doctor_id",
      label: localize("Appointments:Texts:Doctor", "الطبيب"),
      type: "select",
      options: doctorOptions,
    },
    {
      name: "status",
      label: localize("Appointments:Texts:Status", "الحالة"),
      type: "select",
      options: Object.entries(STATUS_LABELS).map(([value, label]) => ({
        value,
        label,
      })),
    },
    {
      name: "appointment_date",
      label: localize("Appointments:Texts:Date", "التاريخ"),
      type: "date",
      required: true,
    },
    {
      name: "appointment_time",
      label: localize("Appointments:Texts:Time", "الوقت"),
      type: "time",
      required: true,
    },
    {
      name: "notes",
      label: localize("Appointments:Texts:Notes", "ملاحظات"),
      type: "textarea",
    },
  ];

  const openNew = () => {
    setEditing(null);
    setForm({
      appointment_date: today(),
      appointment_time: "10:00",
      status: "pending",
    });
    setOpen(true);
  };

  const openEdit = (appointment) => {
    setEditing(appointment);
    setForm({ ...appointment });
    setOpen(true);
  };

  const pendingMessage = () =>
    localize(
      "Appointments:Texts:PendingEndpointMessage",
      "المواعيد لسه مش مربوطة بالباك إند: مفيش Appointment entity ولا endpoint في DentalClinic_backend، فالحفظ ملغي ومفيش أي بيانات اتحفظت.",
    );

  const save = () => {
    for (const field of fields) {
      if (field.required && !form[field.name]) {
        toast.error(localize("Appointments:Texts:FieldIsRequired", 'حقل "{{0}}" مطلوب').replace("{{0}}", field.label));
        return;
      }
    }

    toast.warning(pendingMessage());

    setOpen(false);
  };

  const setSt = () => {
    toast.warning(pendingMessage());
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {localize("Appointments:Texts:AppointmentsAndBookings", "المواعيد والحجوزات")}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {localize(
              "Appointments:Texts:ScheduleOrganizedByDateAndTime",
              "جدول منظم حسب التاريخ والوقت",
            )}
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void reload()} disabled={loading}>
            <RefreshCw className="ml-2 h-4 w-4" />
            {localize("Appointments:Texts:Update", "تحديث")}
          </Button>

          <Button onClick={openNew}>
            <Plus className="h-4 w-4" />
            {localize("Appointments:Texts:BookAppointment", "حجز موعد")}
          </Button>
        </div>
      </div>

      <BackendPendingNotice
        title={localize(
          "Appointments:Texts:PendingEndpointTitle",
          "جدول المواعيد بانتظار endpoint في الباك إند",
        )}
        message={localize(
          "Appointments:Texts:PendingEndpointBody",
          "القوائم جوه الفورم (المرضى، الأطباء، التخصصات) جاية من الـ API الحقيقي. الجدول فاضي لأن مفيش Appointment في DentalClinic_backend، والحفظ أو تغيير الحالة مش هيخزن أي حاجة لحد ما الـ endpoint يبقى موجود.",
        )}
        endpoints={ENDPOINTS}
      />

      {errors.length > 0 && (
        <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-semibold text-destructive">
            {localize("Appointments:Texts:UnableToLoadLookups", "تعذر تحميل بيانات المرضى أو الأطباء")}
          </p>

          <ul className="mt-1 space-y-1 text-muted-foreground">
            {errors.map((error) => (
              <li key={error.resource}>
                <span dir="ltr" className="font-mono text-xs">
                  {error.resource}
                </span>
                {" — "}
                {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border bg-card p-1">
          {RANGES.map((item) => (
            <button
              key={item.v}
              onClick={() => setRange(item.v)}
              className={cn(
                "rounded-lg px-4 py-1.5 text-sm",
                range === item.v
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.l}
            </button>
          ))}
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-9 rounded-xl border bg-card px-3 text-sm"
        >
          <option value="">{localize("Appointments:Texts:AllStatuses", "كل الحالات")}</option>

          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-secondary-foreground">
              <tr>
                {[
                  localize("Appointments:Texts:Time", "الوقت"),
                  localize("Appointments:Texts:Patient", "المريض"),
                  localize("Appointments:Texts:Service", "الخدمة"),
                  localize("Appointments:Texts:Doctor", "الطبيب"),
                  localize("Appointments:Texts:Status", "الحالة"),
                  localize("Appointments:Texts:Procedures", "إجراءات"),
                ].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-right font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {localize("Appointments:Texts:Loading", "جارِ التحميل...")}
                  </td>
                </tr>
              ) : (
                groups.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      {localize(
                        "Appointments:Texts:NoAppointments",
                        "لا توجد مواعيد — الجدول هيتملى أول ما endpoint المواعيد يبقى موجود",
                      )}
                    </td>
                  </tr>
                )
              )}

              {groups.map(([date, appointments]) => (
                <Fragment key={date}>
                  <tr className="bg-primary/5">
                    <td colSpan={6} className="px-4 py-2 font-semibold text-primary">
                      {new Date(date + "T00:00").toLocaleDateString("ar-SA", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}

                      <span className="mr-2 text-xs font-normal text-muted-foreground">
                        ({appointments.length} {localize("Appointments:Texts:Appointment", "موعد")})
                      </span>
                    </td>
                  </tr>

                  {appointments.map((appointment) => (
                    <tr key={appointment.id} className="border-t hover:bg-muted/40">
                      <td className="px-4 py-3 font-mono" dir="ltr">
                        {appointment.appointment_time}
                      </td>

                      <td className="px-4 py-3 font-medium">
                        {lbl(patientOptions, appointment.patient_id)}
                      </td>

                      <td className="px-4 py-3">
                        {lbl(specialtyOptions, appointment.specialty_id)}
                      </td>

                      <td className="px-4 py-3">{lbl(doctorOptions, appointment.doctor_id)}</td>

                      <td className="px-4 py-3">
                        <StatusBadge status={appointment.status} />
                      </td>

                      <td className="px-4 py-2">
                        <div className="flex gap-1">
                          {appointment.status === "pending" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              title={localize("Appointments:Texts:Confirmation", "تأكيد")}
                              onClick={() => setSt(appointment, "confirmed")}
                            >
                              <Check className="h-4 w-4 text-success" />
                            </Button>
                          )}

                          {appointment.status === "confirmed" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              title={localize("Appointments:Texts:Completed", "مكتمل")}
                              onClick={() => setSt(appointment, "completed")}
                            >
                              <CheckCheck className="h-4 w-4 text-primary" />
                            </Button>
                          )}

                          {appointment.status !== "cancelled" &&
                            appointment.status !== "completed" && (
                              <Button
                                size="icon"
                                variant="ghost"
                                title={localize("Appointments:Texts:Cancel", "إلغاء")}
                                onClick={() => setSt(appointment, "cancelled")}
                              >
                                <X className="h-4 w-4 text-warning" />
                              </Button>
                            )}

                          <Button
                            size="icon"
                            variant="ghost"
                            title={localize("Appointments:Texts:Edit", "تعديل")}
                            onClick={() => openEdit(appointment)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="ghost"
                            title={localize("Appointments:Texts:Delete", "حذف")}
                            onClick={() => toast.warning(pendingMessage())}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <FormModal
        open={open}
        onOpenChange={setOpen}
        fields={fields}
        form={form}
        setForm={setForm}
        onSave={save}
      />
    </div>
  );
}

function today() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}
