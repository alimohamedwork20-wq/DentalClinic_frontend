import { STATUS_LABELS, STATUS_STYLES } from "@/lib/labels";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }) {
  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium", STATUS_STYLES[status])}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

