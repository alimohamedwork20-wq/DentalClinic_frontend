import { useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { useLocalization } from "@/context/LocalizationContext";
import { PERMISSIONS, useAuthorization } from "@/services/Authorization";
import { db, useTable } from "@/lib/mock-db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import CrudFormModal from "@/components/shared/CrudFormModal";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function CrudPage(p) {
  const { localize, direction } = useLocalization();
  const { can } = useAuthorization();
  const group = p.permissionGroup || ({ patients: "Patients", doctors: "Doctors" }[p.table]);
  const permission = group ? PERMISSIONS[group] : null;
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [del, setDel] = useState(null);
  const [q, setQ] = useState("");
  const all = useTable(p.table);
  const data = p.sort ? [...all].sort(p.sort) : all;
  const isLoading = false;
  const FormModal = editing ? (p.EditModal ?? CrudFormModal) : (p.CreateModal ?? CrudFormModal);

  const canCreate = Boolean(permission?.Create) && can(permission.Create);
  const canUpdate = Boolean(permission?.Update) && can(permission.Update);
  const canDelete = Boolean(permission?.Delete) && can(permission.Delete);

  const rows = q
    ? data.filter((r) => (p.searchKeys ?? ["name"]).some((k) => String(r[k] ?? "").includes(q)))
    : data;

  const openNew = () => { setEditing(null); setForm({ ...(p.defaults ?? {}) }); setOpen(true); };
  const openEdit = (row) => {
    setEditing(row);
    const f = {};
    p.fields.forEach((fl) => (f[fl.name] = row[fl.name] ?? (fl.type === "switch" ? false : "")));
    setForm(f);
    setOpen(true);
  };

  const save = async () => {
    for (const f of p.fields) if (f.required && !form[f.name]) return void toast.error(`حقل "${f.label}" مطلوب`);
    const payload = {};
    p.fields.forEach((f) => {
      const v = form[f.name];
      payload[f.name] = v === "" || v === undefined ? (f.type === "switch" ? false : null) : f.type === "number" ? Number(v) : v;
    });
    let row;
    if (editing) { db.update(p.table, editing.id, payload); row = { ...editing, ...payload }; }
    else row = db.create(p.table, payload);
    toast.success(editing ? "تم التعديل" : "تمت الإضافة");
    setOpen(false);
    p.onSaved?.(row, !editing);
  };

  const remove = () => {
    db.remove(p.table, del.id);
    setDel(null);
    toast.success("تم الحذف");
  };

  return (
    <div className="space-y-6" dir={direction}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{localize(p.title)}</h1>
          {p.subtitle && <p className="mt-1 text-sm text-muted-foreground">{localize(p.subtitle)}</p>}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={localize("بحث...")} className="w-56 pr-9 bg-card" />
          </div>
          {!p.readOnly && canCreate && <Button onClick={openNew}><Plus className="h-4 w-4" />{localize(p.addLabel ?? "إضافة")}</Button>}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-secondary-foreground">
              <tr>
                {p.columns.map((c) => <th key={c.label} className="px-4 py-3 text-right font-semibold">{localize(c.label)}</th>)}
                <th className="px-4 py-3 text-right font-semibold w-32">{localize("إجراءات")}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={99} className="p-8 text-center text-muted-foreground">{localize("جارِ التحميل...")}</td></tr>}
              {!isLoading && rows.length === 0 && <tr><td colSpan={99} className="p-8 text-center text-muted-foreground">{localize("لا توجد بيانات بعد")}</td></tr>}
              {rows.map((r) => (
                <tr key={r.id} className="border-t hover:bg-muted/40">
                  {p.columns.map((c) => <td key={c.label} className="px-4 py-3">{c.render(r)}</td>)}
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-1">
                      {p.extraActions?.(r)}
                      {!p.readOnly && <>
                        {canUpdate && <Button size="icon" variant="ghost" onClick={() => openEdit(r)} aria-label={localize("تعديل")}><Pencil className="h-4 w-4" /></Button>}
                        {canDelete && <Button size="icon" variant="ghost" onClick={() => setDel(r)} aria-label={localize("حذف")} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>}
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <FormModal
        title={localize(editing ? "تعديل" : p.addLabel ?? "إضافة")}
        open={open}
        onOpenChange={setOpen}
        fields={p.fields}
        form={form}
        setForm={setForm}
        onSave={save}
      />

      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>{localize("تأكيد الحذف")}</AlertDialogTitle>
            <AlertDialogDescription>{localize("هل أنت متأكد؟ لا يمكن التراجع عن هذه العملية.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>{localize("إلغاء")}</AlertDialogCancel>
            <AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground">{localize("حذف")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function FieldInput({ f, value, onChange }) {
  const { localize } = useLocalization();
  if (f.type === "textarea") return <Textarea value={value ?? ""} onChange={(e) => onChange(e.target.value)} rows={3} />;
  if (f.type === "switch") return <div className="pt-1"><Switch checked={!!value} onCheckedChange={onChange} /></div>;
  if (f.type === "select")
    return (
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
        <option value="">— {localize("اختر")} —</option>
        {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  return <Input type={f.type ?? "text"} value={value ?? ""} onChange={(e) => onChange(e.target.value)} dir={f.type === "tel" || f.type === "email" || f.type === "url" ? "ltr" : undefined} />;
}

export function useOptions(table) {
  const rows = useTable(table);
  return rows.map((r) => ({ value: r.id, label: r.full_name ?? r.name }));
}
