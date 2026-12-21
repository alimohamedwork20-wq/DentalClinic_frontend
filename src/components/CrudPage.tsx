import { useState, type ReactNode } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { db, useTable, type Table } from "@/lib/mock-db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "time" | "textarea" | "switch" | "select" | "email" | "tel" | "url";
  options?: { value: string; label: string }[];
  required?: boolean;
  full?: boolean;
};
export type Column = { label: string; render: (row: any) => ReactNode };

type Props = {
  title: string;
  subtitle?: string;
  table: Table;
  sort?: (a: any, b: any) => number;
  fields: Field[];
  columns: Column[];
  searchKeys?: string[];
  defaults?: Record<string, any>;
  addLabel?: string;
  onSaved?: (row: any, isNew: boolean) => void;
  extraActions?: (row: any) => ReactNode;
  readOnly?: boolean;
};

export function CrudPage(p: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [del, setDel] = useState<any | null>(null);
  const [q, setQ] = useState("");
  const all = useTable(p.table) as any[];
  const data = p.sort ? [...all].sort(p.sort) : all;
  const isLoading = false;

  const rows = q
    ? data.filter((r) => (p.searchKeys ?? ["name"]).some((k) => String(r[k] ?? "").includes(q)))
    : data;

  const openNew = () => { setEditing(null); setForm({ ...(p.defaults ?? {}) }); setOpen(true); };
  const openEdit = (row: any) => {
    setEditing(row);
    const f: Record<string, any> = {};
    p.fields.forEach((fl) => (f[fl.name] = row[fl.name] ?? (fl.type === "switch" ? false : "")));
    setForm(f);
    setOpen(true);
  };

  const save = async () => {
    for (const f of p.fields) if (f.required && !form[f.name]) return void toast.error(`حقل "${f.label}" مطلوب`);
    const payload: Record<string, any> = {};
    p.fields.forEach((f) => {
      const v = form[f.name];
      payload[f.name] = v === "" || v === undefined ? (f.type === "switch" ? false : null) : f.type === "number" ? Number(v) : v;
    });
    let row: any;
    if (editing) { db.update(p.table, editing.id, payload as any); row = { ...editing, ...payload }; }
    else row = db.create(p.table, payload as any);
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{p.title}</h1>
          {p.subtitle && <p className="mt-1 text-sm text-muted-foreground">{p.subtitle}</p>}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بحث..." className="w-56 pr-9 bg-card" />
          </div>
          {!p.readOnly && (
            <Button onClick={openNew}><Plus className="h-4 w-4" />{p.addLabel ?? "إضافة"}</Button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-secondary-foreground">
              <tr>
                {p.columns.map((c) => <th key={c.label} className="px-4 py-3 text-start font-semibold">{c.label}</th>)}
                <th className="px-4 py-3 text-start font-semibold w-32">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && <tr><td colSpan={99} className="p-8 text-center text-muted-foreground">جارِ التحميل...</td></tr>}
              {!isLoading && rows.length === 0 && <tr><td colSpan={99} className="p-8 text-center text-muted-foreground">لا توجد بيانات بعد</td></tr>}
              {rows.map((r) => (
                <tr key={r.id} className="border-t hover:bg-muted/40">
                  {p.columns.map((c) => <td key={c.label} className="px-4 py-3">{c.render(r)}</td>)}
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-1">
                      {p.extraActions?.(r)}
                      {!p.readOnly && <>
                        <Button size="icon" variant="ghost" onClick={() => openEdit(r)} aria-label="تعديل"><Pencil className="h-4 w-4" /></Button>
                        <Button size="icon" variant="ghost" onClick={() => setDel(r)} aria-label="حذف" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editing ? "تعديل" : p.addLabel ?? "إضافة"}</DialogTitle></DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2 max-h-[65vh] overflow-y-auto p-1">
            {p.fields.map((f) => (
              <div key={f.name} className={f.full || f.type === "textarea" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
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

      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد الحذف</AlertDialogTitle>
            <AlertDialogDescription>هل أنت متأكد؟ لا يمكن التراجع عن هذه العملية.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={remove} className="bg-destructive text-destructive-foreground">حذف</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function FieldInput({ f, value, onChange }: { f: Field; value: any; onChange: (v: any) => void }) {
  if (f.type === "textarea") return <Textarea value={value ?? ""} onChange={(e) => onChange(e.target.value)} rows={3} />;
  if (f.type === "switch") return <div className="pt-1"><Switch checked={!!value} onCheckedChange={onChange} /></div>;
  if (f.type === "select")
    return (
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
      >
        <option value="">— اختر —</option>
        {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  return <Input type={f.type ?? "text"} value={value ?? ""} onChange={(e) => onChange(e.target.value)} dir={f.type === "tel" || f.type === "email" || f.type === "url" ? "ltr" : undefined} />;
}

export function useOptions(table: "patients" | "doctors" | "services") {
  const rows = useTable(table) as any[];
  return rows.map((r) => ({ value: r.id, label: r.full_name ?? r.name }));
}
