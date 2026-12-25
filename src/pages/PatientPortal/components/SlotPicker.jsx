import { useEffect, useMemo } from "react";
import { CalendarX2, Check, Clock3, Stethoscope } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDateLabel, getDaySchedule } from "@/lib/bookingSlots";
import { useLocalization } from "@/context/LocalizationContext";

// The doctor's day, as a box of start times. A booked time is greyed out and
// cannot be picked; the rest are one tap away. Changing the date or the doctor
// rebuilds the list, so the box always shows that weekday's window.
export default function SlotPicker({ doctorId, date, value, onChange }) {
  const { localize } = useLocalization("PatientPortal");

  const { window, slots, freeCount } = useMemo(
    () => getDaySchedule(doctorId, date),
    [doctorId, date],
  );

  const selectedIsFree = slots.some((slot) => slot.time === value && !slot.booked);

  // Drop a pick that the new doctor/date no longer offers, so the form never
  // submits a time that isn't on screen.
  useEffect(() => {
    if (value && !selectedIsFree) onChange("");
  }, [value, selectedIsFree, onChange]);

  if (!doctorId) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 px-4 py-6 text-center">
        <Stethoscope className="mx-auto mb-2 h-6 w-6 text-muted-foreground/60" />

        <p className="text-sm text-muted-foreground">
          {localize(
            "PatientPortal:Texts:PickDoctorToSeeSlots",
            "اختار الدكتور الأول، وهتظهر هنا المواعيد المتاحة في اليوم اللي تختاره.",
          )}
        </p>
      </div>
    );
  }

  if (!window) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 px-4 py-6 text-center">
        <CalendarX2 className="mx-auto mb-2 h-6 w-6 text-muted-foreground/60" />

        <p className="text-sm font-medium">
          {localize(
            "PatientPortal:Texts:DoctorOffThisDay",
            "الدكتور مش متاح في اليوم ده.",
          )}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          {localize("PatientPortal:Texts:PickAnotherDay", "اختار يوم تاني من التقويم.")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <Clock3 className="h-4 w-4 text-primary" />
          <span dir="ltr">
            {window.from} - {window.to}
          </span>
        </span>

        <span>{formatDateLabel(date)}</span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border bg-background" />
          {localize("PatientPortal:Texts:Available", "متاح")}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border bg-muted" />
          {localize("PatientPortal:Texts:Booked", "محجوز")}
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-primary bg-primary" />
          {localize("PatientPortal:Texts:Selected", "المختار")}
        </span>

        <span className="ms-auto font-medium text-foreground">
          {localize("PatientPortal:Texts:FreeSlots", "مواعيد متاحة")}: {freeCount}
        </span>
      </div>

      {slots.length ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
          {slots.map((slot) => {
            const selected = slot.time === value;

            return (
              <button
                key={slot.time}
                type="button"
                disabled={slot.booked}
                aria-pressed={selected}
                aria-label={`${slot.label} ${
                  slot.booked
                    ? localize("PatientPortal:Texts:Booked", "محجوز")
                    : localize("PatientPortal:Texts:Available", "متاح")
                }`}
                onClick={() => onChange(selected ? "" : slot.time)}
                className={cn(
                  "relative flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-sm font-medium transition-colors",
                  selected &&
                    "border-primary bg-primary text-primary-foreground shadow-sm",
                  !selected &&
                    slot.booked &&
                    "cursor-not-allowed border-dashed bg-muted/60 text-muted-foreground/60",
                  !selected &&
                    !slot.booked &&
                    "bg-background hover:border-primary hover:bg-primary/5",
                )}
              >
                <span dir="ltr">{slot.label}</span>

                {slot.booked && (
                  <span className="mt-0.5 text-[10px] font-normal">
                    {localize("PatientPortal:Texts:Booked", "محجوز")}
                  </span>
                )}

                {selected && (
                  <Check className="absolute end-1.5 top-1.5 h-3.5 w-3.5" aria-hidden />
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="py-3 text-center text-sm text-muted-foreground">
          {localize("PatientPortal:Texts:NoSlotsThisDay", "مفيش مواعيد متاحة في اليوم ده.")}
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        {localize(
          "PatientPortal:Texts:SlotDurationHint",
          "مدة الموعد ٣٠ دقيقة، والمواعيد بتوقيت العيادة.",
        )}
      </p>
    </div>
  );
}
