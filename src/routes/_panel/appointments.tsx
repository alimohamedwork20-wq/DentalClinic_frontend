import { createFileRoute } from "@tanstack/react-router";
import { Fragment, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { db, useTable, type Appointment } from "@/lib/mock-db";
import { useOptions, FieldInput, type Field } from "@/components/CrudPage";
import { StatusBadge, SourceBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { STATUS_LABELS } from "@/lib/labels";
import { triggerWebhook } from "@/lib/webhooks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_panel/appointments")({
  head: () => ({
    meta: [
      { title: "المواعيد والحجوزات | عيادة الابتسامة" },
      { name: "description", content: "جدول المواعيد والحجوزات منظم حسب التاريخ والوقت." },
      { property: "og:title", content: "المواعيد والحجوزات | عيادة الابتسامة" },
      { property: "og:description", content: "جدول حجوزات العيادة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Appointments,
});

const today = () => new Date().toISOString().slice(0, 10);
const RANGES = [
  { v: "today", l: "اليوم" },
  { v: "upcoming", l: "القادمة" },
  { v: "past", l: "السابقة" },
  { v: "all", l: "الكل" },
];

function Appointments() {
  const appts = useTable("appointments");
  const patients = useOptions("patients");
  const doctors = useOptions("doctors");
  const services = useOptions("services");
  const [range, setRange] = useState("upcoming");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const lbl = (o: { value: string; label: string }[], id?: string) => o.find((x) => x.value === id)?.label ?? "—";

  const groups = useMemo(() => {
    const t = today();
    const list = appts
      .filter((a) => (range === "today" ? a.appointment_date === t : range === "upcoming" ? a.appointment_date >= t : range === "past" ? a.appointment_date < t : true))
      .filter((a) => !status || a.status === status)
      .sort((a, b) => (a.appointment_date + a.appointment_time).localeCompare(b.appointment_date + b.appointment_time));
    if (range === "past") list.reverse();
    const m = new Map<string, Appointment[]>();
    list.forEach((a) => m.set(a.appointment_date, [...(m.get(a.appointment_date) ?? []), a]));
    return [...m.entries()];
  }, [appts, range, status]);

  const fields: Field[] = [
    { name: "patient_id", label: "المريض", type: "select", options: patients, required: true },
    { name: "service_id", label: "الخدمة", type: "select", options: services },
    { name: "doctor_id", label: "الطبيب", type: "select", options: doctors },
    { name: "status", label: "الحالة", type: "select", options: Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })) },
    { name: "appointment_date", label: "التاريخ", type: "date", required: true },
    { name: "appointment_time", label: "الوقت", type: "time", required: true },
    { name: "notes", label: "ملاحظات", type: "textarea" },
  ];

  const openNew = () => { setEditing(null); setForm({ appointment_date: today(), appointment_time: "10:00", status: "pending", source: "staff" }); setOpen(true); };
  const openEdit = (a: Appointment) => { setEditing(a); setForm({ ...a }); setOpen(true); };
  const save = () => {
    for (const f of fields) if (f.required && !form[f.name]) return void toast.error(`حقل "${f.label}" مطلوب`);
    if (editing) db.update("appointments", editing.id, form);
    else { const r = db.create("appointments", { source: "staff", ...form } as any); triggerWebhook("appointment.created", r); }
    toast.success("تم الحفظ");
    setOpen(false);
  };
  const setSt = (a: Appointment, s: Appointment["status"]) => {
    db.update("appointments", a.id, { status: s });
    if (s === "confirmed" || s === "cancelled") triggerWebhook(`appointment.${s}`, { ...a, status: s });
    toast.success(`تم تغيير الحالة إلى: ${STATUS_LABELS[s]}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">المواعيد والحجوزات</h1>
          <p className="mt-1 text-sm text-muted-foreground">جدول منظم حسب التاريخ والوقت</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4" />حجز موعد</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border bg-card p-1">
          {RANGES.map((r) => (
            <button key={r.v} onClick={() => setRange(r.v)} className={cn("rounded-lg px-4 py-1.5 text-sm", range === r.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{r.l}</button>
          ))}
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-9 rounded-xl border bg-card px-3 text-sm">
          <option value="">كل الحالات</option>
          {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-secondary-foreground">
              <tr>
                {["الوقت", "المريض", "الخدمة", "الطبيب", "المصدر", "الحالة", "إجراءات"].map((h) => <th key={h} className="px-4 py-3 text-start font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {groups.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">لا توجد مواعيد</td></tr>}
              {groups.map(([date, list]) => (
                <Fragment key={date}>
                  <tr className="bg-primary/5">
                    <td colSpan={7} className="px-4 py-2 font-semibold text-primary">
                      {new Date(date + "T00:00").toLocaleDateString("ar-SA", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      <span className="mr-2 text-xs font-normal text-muted-foreground">({list.length} موعد)</span>
                    </td>
                  </tr>
                  {list.map((a) => (
                    <tr key={a.id} className="border-t hover:bg-muted/40">
                      <td className="px-4 py-3 font-mono" dir="ltr">{a.appointment_time}</td>
                      <td className="px-4 py-3 font-medium">{lbl(patients, a.patient_id)}</td>
                      <td className="px-4 py-3">{lbl(services, a.service_id)}</td>
                      <td className="px-4 py-3">{lbl(doctors, a.doctor_id)}</td>
                      <td className="px-4 py-3"><SourceBadge source={a.source} /></td>
                      <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                      <td className="px-4 py-2">
                        <div className="flex gap-1">
                          {a.status === "pending" && <Button size="icon" variant="ghost" title="تأكيد" onClick={() => setSt(a, "confirmed")}><Check className="h-4 w-4 text-success" /></Button>}
                          {a.status === "confirmed" && <Button size="icon" variant="ghost" title="مكتمل" onClick={() => setSt(a, "completed")}><CheckCheck className="h-4 w-4 text-primary" /></Button>}
                          {a.status !== "cancelled" && a.status !== "completed" && <Button size="icon" variant="ghost" title="إلغاء" onClick={() => setSt(a, "cancelled")}><X className="h-4 w-4 text-warning" /></Button>}
                          <Button size="icon" variant="ghost" title="تعديل" onClick={() => openEdit(a)}><Pencil className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" title="حذف" onClick={() => { db.remove("appointments", a.id); toast.success("تم الحذف"); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? "تعديل الموعد" : "حجز موعد جديد"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
                <Label>{f.label}{f.required && <span className="text-destructive"> *</span>}</Label>
                <FieldInput f={f} value={form[f.name]} onChange={(v) => setForm((s) => ({ ...s, [f.name]: v }))} />
              </div>
            ))}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button>
            <Button onClick={save}>حفظ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
