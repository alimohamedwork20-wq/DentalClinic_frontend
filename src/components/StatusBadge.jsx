import { STATUS_STYLES } from "@/lib/labels";
import { useLocalization } from "@/context/LocalizationContext";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }) {
  const { localize } = useLocalization();
  const statusKeys = {
    pending: "Appointments:Texts:WaitingForConfirmation",
    confirmed: "Appointments:Texts:Confirmed",
    completed: "Appointments:Texts:Completed",
    cancelled: "Appointments:Texts:Cancelled",
  };
  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium", STATUS_STYLES[status])}>
      {statusKeys[status] ? localize(statusKeys[status]) : status}
    </span>
  );
}

