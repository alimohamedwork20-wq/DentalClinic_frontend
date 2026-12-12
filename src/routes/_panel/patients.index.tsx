import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { FileText, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PatientService } from "@/services/PatientService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_panel/patients/")({
  head: () => ({ meta: [{ title: "سجلات المرضى | عيادة الابتسامة" }] }),
  component: Patients,
});

type Patient = { id: string; fullName?: string; address?: string; gender?: number; dateOfBirth?: string; userId?: string };
type PatientForm = { fullName: string; phone: string; address: string; gender: string; dateOfBirth: string };

const emptyForm: PatientForm = { fullName: "", phone: "", address: "", gender: "", dateOfBirth: "" };

function Patients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState<PatientForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try { const result = await PatientService.getList({ filter, maxResultCount: 100 }); setPatients(result.items); }
    catch (error) { toast.error(error instanceof Error ? error.message : "تعذر تحميل المرضى"); }
    finally { setLoading(false); }
  }, [filter]);
  useEffect(() => { void load(); }, [load]);

  const create = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const edit = (patient: Patient) => {
    setEditing(patient);
    setForm({ fullName: patient.fullName || "", phone: "", address: patient.address || "", gender: patient.gender == null ? "" : String(patient.gender), dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.slice(0, 10) : "" });
    setOpen(true);
  };
  const save = async () => {
    if (!form.fullName.trim()) return toast.error("اسم المريض مطلوب");
    if (!form.gender) return toast.error("اختر قيمة النوع حسب الـ Enum");
    setSaving(true);
    const payload = {
      fullName: form.fullName.trim(),
      phone: form.phone || null,
      address: form.address || null,
      gender: Number(form.gender),
      dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : null,
    };
    try {
      if (editing) await PatientService.update(editing.id, payload);
      else await PatientService.create(payload);
      toast.success(editing ? "تم تحديث بيانات المريض" : "تمت إضافة المريض");
      setOpen(false); await load();
    } catch (error) { toast.error(error instanceof Error ? error.message : "تعذر حفظ بيانات المريض"); }
    finally { setSaving(false); }
  };
  const remove = async (patient: Patient) => {
    if (!window.confirm(`هل تريد حذف سجل "${patient.fullName || "المريض"}"؟`)) return;
    try { await PatientService.remove(patient.id); toast.success("تم حذف السجل"); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "تعذر حذف المريض"); }
  };

  return <div className="space-y-6" dir="rtl">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-bold">سجلات المرضى</h1><p className="mt-1 text-sm text-muted-foreground">البيانات المعروضة من DentalClinic API.</p></div>
      <div className="flex gap-2"><Button variant="outline" onClick={() => void load()}><RefreshCw className="h-4 w-4" /> تحديث</Button><Button onClick={create}><Plus className="h-4 w-4" /> إضافة مريض</Button></div>
    </div>
    <Input value={filter} onChange={e => setFilter(e.target.value)} placeholder="ابحث باسم المريض..." className="max-w-sm" />
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="grid grid-cols-[1fr_1fr_120px_100px] gap-3 bg-secondary/60 px-4 py-3 text-sm font-semibold"><span>الاسم</span><span>العنوان</span><span>النوع (Enum)</span><span>إجراءات</span></div>
      {loading ? <p className="p-8 text-center text-muted-foreground">جارٍ تحميل المرضى...</p> : patients.length === 0 ? <p className="p-8 text-center text-muted-foreground">لا توجد سجلات مرضى.</p> : patients.map(patient => <div key={patient.id} className="grid grid-cols-[1fr_1fr_120px_100px] items-center gap-3 border-t px-4 py-3 text-sm">
        <span className="font-medium">{patient.fullName || "—"}</span><span>{patient.address || "—"}</span><span>{patient.gender == null ? "—" : String(patient.gender)}</span>
        <div className="flex gap-1"><Button size="icon" variant="ghost" onClick={() => edit(patient)} aria-label="تعديل"><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" onClick={() => void remove(patient)} aria-label="حذف"><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
      </div>)}
    </div>
    <p className="text-xs text-muted-foreground">ملاحظة: الـ API يستقبل رقم الهاتف عند الإنشاء والتعديل، لكنه لا يعيده ضمن PatientDto؛ لذلك لن يظهر في القائمة حاليًا.</p>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent dir="rtl">
      <DialogHeader><DialogTitle>{editing ? "تعديل بيانات المريض" : "إضافة مريض جديد"}</DialogTitle></DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2"><Label>الاسم الكامل</Label><Input value={form.fullName} onChange={e => setForm(s => ({ ...s, fullName: e.target.value }))} /></div>
        <div className="space-y-2"><Label>رقم الهاتف</Label><Input value={form.phone} onChange={e => setForm(s => ({ ...s, phone: e.target.value }))} dir="ltr" /></div>
        <div className="space-y-2"><Label>قيمة النوع حسب الـ Enum</Label><Select value={form.gender} onValueChange={gender => setForm(s => ({ ...s, gender }))}><SelectTrigger><SelectValue placeholder="اختر القيمة" /></SelectTrigger><SelectContent><SelectItem value="1">1</SelectItem><SelectItem value="2">2</SelectItem></SelectContent></Select></div>
        <div className="space-y-2"><Label>تاريخ الميلاد</Label><Input type="date" value={form.dateOfBirth} onChange={e => setForm(s => ({ ...s, dateOfBirth: e.target.value }))} /></div>
        <div className="space-y-2"><Label>العنوان</Label><Input value={form.address} onChange={e => setForm(s => ({ ...s, address: e.target.value }))} /></div>
      </div>
      <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>إلغاء</Button><Button onClick={() => void save()} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ"}</Button></DialogFooter>
    </DialogContent></Dialog>
  </div>;
}
