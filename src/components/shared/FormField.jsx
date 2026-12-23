import { useLocalization } from "@/context/LocalizationContext";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

// One form control for a field descriptor, shared by the appointment and visit
// forms. No data access here, only inputs.
export function FieldInput({ f, value, onChange }) {
  const { localize } = useLocalization();

  if (f.type === "textarea")
    return <Textarea value={value ?? ""} onChange={(e) => onChange(e.target.value)} rows={3} />;

  if (f.type === "switch")
    return (
      <div className="pt-1">
        <Switch checked={!!value} onCheckedChange={onChange} />
      </div>
    );

  if (f.type === "select")
    return (
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
      >
        <option value="">— {localize("Common:Texts:Select", "اختر")} —</option>
        {f.options?.map((o) => (
          <option key={o.value} value={o.value}>
            {localize(o.label, o.fallback)}
          </option>
        ))}
      </select>
    );

  return (
    <Input
      type={f.type ?? "text"}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      dir={f.type === "tel" || f.type === "email" || f.type === "url" ? "ltr" : undefined}
    />
  );
}

export default FieldInput;
