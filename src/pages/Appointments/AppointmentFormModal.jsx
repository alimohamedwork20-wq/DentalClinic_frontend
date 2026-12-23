import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FieldInput } from "@/components/shared/FormField";
import { useLocalization } from "@/context/LocalizationContext";

export default function AppointmentFormModal({ title, open, onOpenChange, fields, form, setForm, onSave }) {
  const { localize } = useLocalization("Appointments");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" dir="rtl">
        <DialogHeader><DialogTitle>{localize(title)}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
              <Label>{localize(f.label)}{f.required && <span className="text-destructive"> *</span>}</Label>
              <FieldInput f={f} value={form[f.name]} onChange={(value) => setForm((state) => ({ ...state, [f.name]: value }))} />
            </div>
          ))}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>{localize("Appointments:Texts:Cancel")}</Button>
          <Button onClick={onSave}>{localize("Appointments:Texts:Save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
