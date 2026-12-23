import { useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";

import { useClinicData } from "@/hooks/useClinicData";
import BackendPendingNotice from "@/components/shared/BackendPendingNotice";
import CrudFormModal from "@/components/shared/CrudFormModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalization } from "@/context/LocalizationContext";

// Visits have no backend endpoint yet (no Visit entity in DentalClinic_backend),
// so the table stays empty and saving is blocked with a clear message. The
// patient / doctor / specialty options come from the real API.
const VISITS_ENDPOINT_READY = false;

const ENDPOINTS = [
  "Visit entity + IVisitAppService",
  "GET  /api/app/visit?PatientId=&DoctorId=",
  "POST /api/app/visit",
  "PUT  /api/app/visit/{id}",
];

export default function VisitsPage() {
  const { localize, direction } = useLocalization("Visits");
  const { patients, doctors, specialties, loading, errors, reload } = useClinicData();

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({});
  const [query, setQuery] = useState("");

  const fields = [
    {
      name: "patient_id",
      label: localize("Visits:Texts:Patient", "المريض"),
      type: "select",
      options: patients.map((p) => ({ value: p.id, label: p.full_name })),
      required: true,
    },
    {
      name: "doctor_id",
      label: localize("Visits:Texts:Doctor", "الطبيب"),
      type: "select",
      options: doctors.map((d) => ({ value: d.id, label: d.name })),
    },
    {
      name: "specialty_id",
      label: localize("Visits:Texts:Service", "الخدمة"),
      type: "select",
      options: specialties.map((s) => ({ value: s.id, label: s.name })),
    },
    {
      name: "visit_date",
      label: localize("Visits:Texts:VisitDate", "تاريخ الزيارة"),
      type: "date",
      required: true,
    },
    { name: "cost", label: localize("Visits:Texts:Cost", "التكلفة"), type: "number" },
    { name: "diagnosis", label: localize("Visits:Texts:Diagnosis", "التشخيص"), type: "textarea" },
    { name: "treatment", label: localize("Visits:Texts:Treatment", "العلاج"), type: "textarea" },
    { name: "notes", label: localize("Visits:Texts:DoctorSNotes", "ملاحظات الطبيب"), type: "textarea" },
  ];

  const pendingMessage = () =>
    localize(
      "Visits:Texts:PendingEndpointMessage",
      "الزيارات لسه مش مربوطة بالباك إند: مفيش Visit entity ولا endpoint، فمفيش أي حاجة اتحفظت.",
    );

  const openNew = () => {
    setForm({ visit_date: new Date().toISOString().slice(0, 10), cost: 0 });
    setOpen(true);
  };

  const save = () => {
    for (const field of fields) {
      if (field.required && !form[field.name]) {
        toast.error(
          localize("Visits:Texts:FieldIsRequired", 'حقل "{{0}}" مطلوب').replace(
            "{{0}}",
            field.label,
          ),
        );
        return;
      }
    }

    toast.warning(pendingMessage());
    setOpen(false);
  };

  return (
    <div className="space-y-6" dir={direction}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {localize("Visits:Texts:DoctorSVisitRecord", "سجل زيارات الطبيب")}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {localize(
              "Visits:Texts:RecordDiagnosisAndTreatmentForEachVisit",
              "تدوين التشخيص والعلاج لكل زيارة",
            )}
          </p>
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={localize("Visits:Texts:Search", "بحث...")}
              className="w-56 bg-card pr-9"
            />
          </div>

          <Button variant="outline" onClick={() => void reload()} disabled={loading}>
            <RefreshCw className="ml-2 h-4 w-4" />
            {localize("Visits:Texts:Update", "تحديث")}
          </Button>

          <Button onClick={openNew}>
            <Plus className="ml-2 h-4 w-4" />
            {localize("Visits:Texts:RecordVisit", "تسجيل زيارة")}
          </Button>
        </div>
      </div>

      <BackendPendingNotice
        title={localize(
          "Visits:Texts:PendingEndpointTitle",
          "سجل الزيارات بانتظار endpoint في الباك إند",
        )}
        message={localize(
          "Visits:Texts:PendingEndpointBody",
          "قوائم المرضى والأطباء والتخصصات جوه الفورم جاية من الـ API الحقيقي، لكن الجدول فاضي لأن مفيش Visit في DentalClinic_backend.",
        )}
        endpoints={ENDPOINTS}
      />

      {errors.length > 0 && (
        <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-semibold text-destructive">
            {localize("Visits:Texts:UnableToLoadLookups", "تعذر تحميل بيانات المرضى أو الأطباء")}
          </p>

          <ul className="mt-1 space-y-1 text-muted-foreground">
            {errors.map((error) => (
              <li key={error.resource}>
                <span dir="ltr" className="font-mono text-xs">
                  {error.resource}
                </span>
                {" — "}
                {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-secondary-foreground">
              <tr>
                {[
                  localize("Visits:Texts:Date", "التاريخ"),
                  localize("Visits:Texts:Patient", "المريض"),
                  localize("Visits:Texts:Doctor", "الطبيب"),
                  localize("Visits:Texts:Diagnosis", "التشخيص"),
                  localize("Visits:Texts:Treatment", "العلاج"),
                  localize("Visits:Texts:Cost", "التكلفة"),
                ].map((heading) => (
                  <th key={heading} className="px-4 py-3 text-right font-semibold">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  {loading
                    ? localize("Visits:Texts:Loading", "جارِ التحميل...")
                    : localize(
                        "Visits:Texts:NoDataYet",
                        "لا توجد بيانات بعد — الجدول هيتملى أول ما endpoint الزيارات يبقى موجود",
                      )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <CrudFormModal
        title={localize("Visits:Texts:RecordVisit", "تسجيل زيارة")}
        open={open}
        onOpenChange={setOpen}
        fields={fields}
        form={form}
        setForm={setForm}
        onSave={save}
      />
    </div>
  );
}
