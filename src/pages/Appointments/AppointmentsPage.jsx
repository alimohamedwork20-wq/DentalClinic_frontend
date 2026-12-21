import { Fragment, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, CheckCheck } from "lucide-react";
import { toast } from "sonner";

import { db, useTable } from "@/lib/mock-db";
import { useOptions } from "@/components/shared/CrudPage";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import CreateAppointmentModal from "@/pages/Appointments/CreateAppointmentModal";
import EditAppointmentModal from "@/pages/Appointments/EditAppointmentModal";
import { useLocalization } from "@/context/LocalizationContext";

export default function AppointmentsPage() {
  const { localize } = useLocalization("Appointments");

  const RANGES = [
    { v: "today", l: localize("Appointments:Texts:Day") },
    { v: "upcoming", l: localize("Appointments:Texts:Upcoming") },
    { v: "past", l: localize("Appointments:Texts:Previous") },
    { v: "all", l: localize("Appointments:Texts:All") },
  ];

  const appts = useTable("appointments");
  const patients = useOptions("patients");
  const doctors = useOptions("doctors");
  const services = useOptions("services");

  const [range, setRange] = useState("upcoming");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const lbl = (options, id) => options.find((item) => item.value === id)?.label ?? "—";

  const FormModal = editing ? EditAppointmentModal : CreateAppointmentModal;

  const groups = useMemo(() => {
    const currentDate = today();

    const list = appts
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
  }, [appts, range, status]);

  const fields = [
    {
      name: "patient_id",
      label: localize("Appointments:Texts:Patient"),
      type: "select",
      options: patients,
      required: true,
    },
    {
      name: "service_id",
      label: localize("Appointments:Texts:Service"),
      type: "select",
      options: services,
    },
    {
      name: "doctor_id",
      label: localize("Appointments:Texts:Doctor"),
      type: "select",
      options: doctors,
    },
    {
      name: "status",
      label: localize("Appointments:Texts:Status"),
      type: "select",
      options: Object.entries(STATUS_LABELS).map(([value, label]) => ({
        value,
        label,
      })),
    },
    {
      name: "appointment_date",
      label: localize("Appointments:Texts:Date"),
      type: "date",
      required: true,
    },
    {
      name: "appointment_time",
      label: localize("Appointments:Texts:Time"),
      type: "time",
      required: true,
    },
    {
      name: "notes",
      label: localize("Appointments:Texts:Notes"),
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

  const save = () => {
    for (const field of fields) {
      if (field.required && !form[field.name]) {
        toast.error(localize("Appointments:Texts:FieldIsRequired").replace("{{0}}", field.label));
        return;
      }
    }

    if (editing) {
      db.update("appointments", editing.id, form);
    } else {
      db.create("appointments", form);
    }

    toast.success(localize("Appointments:Texts:TheSaveHasBeenCompleted"));

    setOpen(false);
  };

  const setSt = (appointment, newStatus) => {
    db.update("appointments", appointment.id, {
      status: newStatus,
    });

    const statusKey =
      {
        pending: "Appointments:Texts:WaitingForConfirmation",
        confirmed: "Appointments:Texts:Confirmed",
        completed: "Appointments:Texts:Completed",
        cancelled: "Appointments:Texts:Cancelled",
      }[newStatus] || "Appointments:Texts:Status";

    toast.success(
      localize("Appointments:Texts:TheStatusHasBeenChangedTo").replace(
        "{{0}}",
        localize(statusKey),
      ),
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {localize("Appointments:Texts:AppointmentsAndBookings")}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {localize("Appointments:Texts:ScheduleOrganizedByDateAndTime")}
          </p>
        </div>

        <Button onClick={openNew}>
          <Plus className="h-4 w-4" />
          {localize("Appointments:Texts:BookAppointment")}
        </Button>
      </div>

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
          <option value="">{localize("Appointments:Texts:AllStatuses")}</option>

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
                  localize("Appointments:Texts:Time"),
                  localize("Appointments:Texts:Patient"),
                  localize("Appointments:Texts:Service"),
                  localize("Appointments:Texts:Doctor"),
                  localize("Appointments:Texts:Status"),
                  localize("Appointments:Texts:Procedures"),
                ].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-right font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {groups.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {localize("Appointments:Texts:NoAppointments")}
                  </td>
                </tr>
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
                        ({appointments.length} {localize("Appointments:Texts:Appointment")})
                      </span>
                    </td>
                  </tr>

                  {appointments.map((appointment) => (
                    <tr key={appointment.id} className="border-t hover:bg-muted/40">
                      <td className="px-4 py-3 font-mono" dir="ltr">
                        {appointment.appointment_time}
                      </td>

                      <td className="px-4 py-3 font-medium">
                        {lbl(patients, appointment.patient_id)}
                      </td>

                      <td className="px-4 py-3">{lbl(services, appointment.service_id)}</td>

                      <td className="px-4 py-3">{lbl(doctors, appointment.doctor_id)}</td>

                      <td className="px-4 py-3">
                        <StatusBadge status={appointment.status} />
                      </td>

                      <td className="px-4 py-2">
                        <div className="flex gap-1">
                          {appointment.status === "pending" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              title={localize("Appointments:Texts:Confirmation")}
                              onClick={() => setSt(appointment, "confirmed")}
                            >
                              <Check className="h-4 w-4 text-success" />
                            </Button>
                          )}

                          {appointment.status === "confirmed" && (
                            <Button
                              size="icon"
                              variant="ghost"
                              title={localize("Appointments:Texts:Completed")}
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
                                title={localize("Appointments:Texts:Cancel")}
                                onClick={() => setSt(appointment, "cancelled")}
                              >
                                <X className="h-4 w-4 text-warning" />
                              </Button>
                            )}

                          <Button
                            size="icon"
                            variant="ghost"
                            title={localize("Appointments:Texts:Edit")}
                            onClick={() => openEdit(appointment)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>

                          <Button
                            size="icon"
                            variant="ghost"
                            title={localize("Appointments:Texts:Delete")}
                            onClick={() => {
                              db.remove("appointments", appointment.id);
                              toast.success(
                                localize("Appointments:Texts:TheDeletionHasBeenCompleted"),
                              );
                            }}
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
