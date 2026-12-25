import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock3, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  DoctorAvailabilityService,
  toDayNumber,
  toTimeInput,
  toTimeSpan,
} from "@/services/DoctorAvailabilityService";
import BackendPendingNotice from "@/components/shared/BackendPendingNotice";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useLocalization } from "@/context/LocalizationContext";

// One interval per doctor per weekday, so the editor is one row per day.
// Sunday = 0 ... Saturday = 6 (the backend enum order).
const DAYS = [
  { value: 0, key: "Sunday", fallback: "الأحد" },
  { value: 1, key: "Monday", fallback: "الاثنين" },
  { value: 2, key: "Tuesday", fallback: "الثلاثاء" },
  { value: 3, key: "Wednesday", fallback: "الأربعاء" },
  { value: 4, key: "Thursday", fallback: "الخميس" },
  { value: 5, key: "Friday", fallback: "الجمعة" },
  { value: 6, key: "Saturday", fallback: "السبت" },
];

const EMPTY_ROW = { from: "09:00", to: "17:00", active: true };

// BusinessException codes -> DoctorPortal localization keys, so a rejected save
// shows the translated sentence instead of the raw code.
const EXCEPTION_TEXTS = {
  "DoctorPortal:DuplicateAvailability": [
    "DoctorPortal:Texts:DuplicateAvailability",
    "الطبيب عنده فترة عمل مسجلة في اليوم ده بالفعل.",
  ],
  "DoctorPortal:InvalidTimeRange": [
    "DoctorPortal:Texts:InvalidTimeRange",
    "وقت البداية لازم يكون قبل وقت النهاية.",
  ],
};

const timeInputClass = "h-10 w-full rounded-md border bg-background px-3 text-sm";

export default function WorkingHoursCard({ doctorId }) {
  const { localize } = useLocalization("DoctorPortal");

  const [rows, setRows] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingDay, setSavingDay] = useState(null);
  const [deletingDay, setDeletingDay] = useState(null);
  const [endpointMissing, setEndpointMissing] = useState(false);

  const messageFor = useCallback(
    (error, fallbackKey, fallbackText) => {
      const code = error?.details?.error?.code;
      const known = code ? EXCEPTION_TEXTS[code] : null;

      if (known) return localize(known[0], known[1]);

      return error?.message || localize(fallbackKey, fallbackText);
    },
    [localize],
  );

  const load = useCallback(async () => {
    if (!doctorId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const items = await DoctorAvailabilityService.getWeek(doctorId);
      const next = {};

      items.forEach((item) => {
        const day = toDayNumber(item.day);

        if (day === null) return;

        next[day] = {
          id: item.id,
          from: toTimeInput(item.fromTime),
          to: toTimeInput(item.toTime),
          active: item.isActive !== false,
        };
      });

      setRows(next);
      setEndpointMissing(false);
    } catch (error) {
      if (error?.status === 404) setEndpointMissing(true);
      else
        toast.error(
          messageFor(
            error,
            "DoctorPortal:Texts:CouldNotLoadWorkingHours",
            "مقدرتش أجيب أوقات العمل.",
          ),
        );
    } finally {
      setLoading(false);
    }
  }, [doctorId, messageFor]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeCount = useMemo(
    () => Object.values(rows).filter((row) => row.id && row.active !== false).length,
    [rows],
  );

  const updateRow = (day, patch) =>
    setRows((previous) => ({
      ...previous,
      [day]: { ...EMPTY_ROW, ...previous[day], ...patch },
    }));

  const save = async (day) => {
    const row = { ...EMPTY_ROW, ...rows[day] };
    const fromTime = toTimeSpan(row.from);
    const toTime = toTimeSpan(row.to);

    if (!fromTime || !toTime) {
      toast.error(
        localize("DoctorPortal:Texts:TimeIsRequired", "لازم تحدد وقت البداية ووقت النهاية."),
      );
      return;
    }

    if (fromTime >= toTime) {
      toast.error(
        localize(
          "DoctorPortal:Texts:InvalidTimeRange",
          "وقت البداية لازم يكون قبل وقت النهاية.",
        ),
      );
      return;
    }

    const payload = { doctorId, day, fromTime, toTime, isActive: row.active !== false };

    setSavingDay(day);

    try {
      let savedId = row.id;

      if (row.id) {
        await DoctorAvailabilityService.update(row.id, payload);
      } else {
        const created = await DoctorAvailabilityService.create(payload);
        savedId = created?.id;
      }

      setRows((previous) => ({
        ...previous,
        [day]: {
          ...row,
          id: savedId,
          from: toTimeInput(fromTime),
          to: toTimeInput(toTime),
        },
      }));

      toast.success(
        localize("DoctorPortal:Texts:WorkingHoursSaved", "تم حفظ أوقات العمل."),
      );
    } catch (error) {
      toast.error(
        messageFor(
          error,
          "DoctorPortal:Texts:CouldNotSaveWorkingHours",
          "مقدرتش أحفظ أوقات العمل.",
        ),
      );
    } finally {
      setSavingDay(null);
    }
  };

  const remove = async (day) => {
    const row = rows[day];

    if (!row?.id) return;

    if (
      !window.confirm(
        localize(
          "DoctorPortal:Texts:AreYouSureYouWantToDeleteThisWorkingHours",
          "متأكد إنك عايز تحذف فترة العمل في اليوم ده؟",
        ),
      )
    )
      return;

    setDeletingDay(day);

    try {
      await DoctorAvailabilityService.remove(row.id);

      setRows((previous) => {
        const next = { ...previous };
        delete next[day];
        return next;
      });

      toast.success(
        localize("DoctorPortal:Texts:WorkingHoursDeleted", "تم حذف فترة العمل."),
      );
    } catch (error) {
      toast.error(
        messageFor(
          error,
          "DoctorPortal:Texts:CouldNotDeleteWorkingHours",
          "مقدرتش أحذف فترة العمل.",
        ),
      );
    } finally {
      setDeletingDay(null);
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            {localize("DoctorPortal:Texts:WorkingHours", "أوقات العمل")}
          </h2>

          <p className="text-sm text-muted-foreground">
            {localize(
              "DoctorPortal:Texts:WorkingHoursHint",
              "حدد فترة عمل واحدة لكل يوم. المرضى هيحجزوا جوه الفترة دي بس.",
            )}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="ml-2 h-4 w-4" />
          {localize("DoctorPortal:Texts:Update", "تحديث")}
        </Button>
      </div>

      {endpointMissing && (
        <BackendPendingNotice
          title={localize(
            "DoctorPortal:Texts:WorkingHoursPendingTitle",
            "أوقات العمل بانتظار endpoint في الباك إند",
          )}
          message={localize(
            "DoctorPortal:Texts:WorkingHoursPendingBody",
            "الصفحة جاهزة، بس الـ API لسه مش شغال على السيرفر. شغّل الـ migration وابعت الـ request تاني.",
          )}
          endpoints={[
            "GET /api/app/doctor-availability?DoctorId=",
            "POST /api/app/doctor-availability",
            "PUT /api/app/doctor-availability/{id}",
            "DELETE /api/app/doctor-availability/{id}",
          ]}
        />
      )}

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
            <Clock3 className="h-4 w-4" />
            {localize("DoctorPortal:Texts:ActiveDays", "أيام العمل")}: {activeCount}
          </span>

          <span>
            {localize(
              "DoctorPortal:Texts:OneIntervalPerDay",
              "فترة واحدة لكل يوم، والتعديل بيتم على اليوم نفسه.",
            )}
          </span>
        </div>

        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {localize("DoctorPortal:Texts:LoadingWorkingHours", "جارٍ تحميل أوقات العمل...")}
          </p>
        ) : (
          <div className="space-y-3">
            {DAYS.map((day) => {
              const row = { ...EMPTY_ROW, ...rows[day.value] };
              const saved = Boolean(rows[day.value]?.id);

              return (
                <div
                  key={day.value}
                  className={`grid gap-3 rounded-xl border p-4 sm:grid-cols-[minmax(0,1fr)_140px_140px_auto] sm:items-center ${
                    row.active === false ? "bg-muted/40" : "bg-background"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Switch
                      dir="ltr"
                      checked={saved}
                      disabled
                      className="disabled:cursor-default disabled:opacity-100"
                      aria-label={`${localize(`DoctorPortal:Texts:${day.key}`, day.fallback)}: ${
                        saved
                          ? localize("DoctorPortal:Texts:Saved", "محفوظ")
                          : localize("DoctorPortal:Texts:NotSet", "غير محدد")
                      }`}
                    />

                    <div className="min-w-0">
                      <p className="font-semibold">
                        {localize(`DoctorPortal:Texts:${day.key}`, day.fallback)}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {saved
                          ? localize("DoctorPortal:Texts:Saved", "محفوظ")
                          : localize("DoctorPortal:Texts:NotSet", "غير محدد")}
                      </p>
                    </div>
                  </div>

                  <label className="space-y-1 text-xs font-medium text-muted-foreground">
                    {localize("DoctorPortal:Texts:FromTime", "من")}
                    <input
                      type="time"
                      dir="ltr"
                      className={timeInputClass}
                      value={row.from}
                      onChange={(event) => updateRow(day.value, { from: event.target.value })}
                    />
                  </label>

                  <label className="space-y-1 text-xs font-medium text-muted-foreground">
                    {localize("DoctorPortal:Texts:ToTime", "إلى")}
                    <input
                      type="time"
                      dir="ltr"
                      className={timeInputClass}
                      value={row.to}
                      onChange={(event) => updateRow(day.value, { to: event.target.value })}
                    />
                  </label>

                  <div className="flex items-center gap-2 sm:justify-end">
                    <Button
                      size="sm"
                      onClick={() => void save(day.value)}
                      disabled={savingDay === day.value}
                    >
                      <Save className="ml-1 h-4 w-4" />
                      {localize("DoctorPortal:Texts:Save", "حفظ")}
                    </Button>

                    {saved && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => void remove(day.value)}
                        disabled={deletingDay === day.value}
                        aria-label={localize(
                          "DoctorPortal:Texts:DeleteWorkingHours",
                          "حذف فترة العمل",
                        )}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
