import { Button } from "@/components/ui/button";
import { useLocalization } from "@/context/LocalizationContext";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export default function CrudFormModal({ title, open, onOpenChange, fields, form, setForm, onSave }) {
  const { localize, direction } = useLocalization();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" dir={direction}>
        <DialogHeader><DialogTitle>{localize(title)}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2 max-h-[65vh] overflow-y-auto p-1">
          {fields.map((f) => (
            <div key={f.name} className={f.full || f.type === "textarea" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
              <Label>{localize(f.label)}{f.required && <span className="text-destructive"> *</span>}</Label>
              <FormField f={f} value={form[f.name]} onChange={(value) => setForm((state) => ({ ...state, [f.name]: value }))} />
            </div>
          ))}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>{localize("Services:Texts:Cancel")}</Button>
          <Button onClick={onSave}>{localize("Services:Texts:Save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function FormField({ f, value, onChange }) {
  const { localize } = useLocalization();
  if (f.type === "textarea") return <Textarea value={value ?? ""} onChange={(e) => onChange(e.target.value)} rows={3} />;
  if (f.type === "switch") return <div className="pt-1"><Switch checked={!!value} onCheckedChange={onChange} /></div>;
  if (f.type === "select") {
    return (
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
        <option value="">— {localize("Services:Texts:Select")} —</option>
        {f.options?.map((option) => <option key={option.value} value={option.value}>{localize(option.label)}</option>)}
      </select>
    );
  }
  return <Input type={f.type ?? "text"} value={value ?? ""} onChange={(e) => onChange(e.target.value)} dir={f.type === "tel" || f.type === "email" || f.type === "url" ? "ltr" : undefined} />;
}
