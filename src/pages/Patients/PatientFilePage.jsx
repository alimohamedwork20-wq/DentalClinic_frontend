import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Phone, MapPin, Cake, UserRound, RefreshCw } from "lucide-react";

import { PatientService } from "@/services/PatientService";
import BackendPendingNotice from "@/components/shared/BackendPendingNotice";
import { Button } from "@/components/ui/button";
import AppLink from "@/components/AppLink";
import { useLocalization } from "@/context/LocalizationContext";

// The patient header is real (GET /api/app/patients/{id}). The appointments and
// visits tabs have no endpoint yet, so they say so instead of showing anything.
export default function PatientFilePage({ id }) {
  const { localize } = useLocalization("Patients");
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!id) {
      setLoading(false);
      setError(localize("Patients:Texts:PatientNotFound", "لم يتم العثور على المريض"));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      setPatient(await PatientService.getById(id));
    } catch (requestError) {
      setError(requestError?.message || localize("Patients:Texts:UnableToLoadPatients", "تعذر تحميل بيانات المريض"));
      setPatient(null);
    } finally {
      setLoading(false);
    }
  }, [id, localize]);

  useEffect(() => {
    void load();
  }, [load]);

  const genderLabel = (value) =>
    value === 1 || value === "Male"
      ? localize("Patients:Texts:Male", "ذكر")
      : value === 2 || value === "Female"
        ? localize("Patients:Texts:Female", "أنثى")
        : "—";

  if (loading) {
    return (
      <div className="rounded-2xl border bg-card p-8 text-center text-muted-foreground">
        {localize("Patients:Texts:LoadingData", "جارٍ تحميل البيانات...")}
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-muted-foreground">{error}</p>

        <div className="flex justify-center gap-2">
          <Button variant="outline" onClick={() => void load()}>
            <RefreshCw className="ml-2 h-4 w-4" />
            {localize("Patients:Texts:Update", "تحديث")}
          </Button>

          <AppLink to="/patients" className="text-primary">
            {localize("Patients:Texts:Back", "رجوع")}
          </AppLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AppLink
        to="/patients"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowRight className="h-4 w-4" />
        {localize("Patients:Texts:PatientRecords", "ملفات المرضى")}
      </AppLink>

      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-2xl font-bold text-primary-foreground">
            {patient.fullName?.[0] ?? <UserRound className="h-6 w-6" />}
          </div>

          <div>
            <h1 className="text-2xl font-bold">{patient.fullName}</h1>
            <p className="text-sm text-muted-foreground">{genderLabel(patient.gender)}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <Info icon={Phone} v={patient.phone} ltr />
          <Info icon={Cake} v={formatDate(patient.dateOfBirth)} />
          <Info icon={MapPin} v={patient.address} />
          <Info
            icon={UserRound}
            v={
              patient.userId
                ? localize("Patients:Texts:HasAccount", "له حساب مسجل")
                : localize("Patients:Texts:NoAccount", "بدون حساب")
            }
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="font-semibold">{localize("Patients:Texts:Appointments", "المواعيد")}</h2>

          <BackendPendingNotice
            title={localize("Patients:Texts:AppointmentsPending", "مواعيد المريض بانتظار endpoint")}
            message={localize(
              "Patients:Texts:AppointmentsPendingBody",
              "محتاجين Appointment مرتبط بالـ PatientId عشان نعرض مواعيد المريض هنا.",
            )}
            endpoints={["GET /api/app/appointment?PatientId={id}"]}
          />
        </section>

        <section className="space-y-3">
          <h2 className="font-semibold">{localize("Patients:Texts:Visits", "الزيارات")}</h2>

          <BackendPendingNotice
            title={localize("Patients:Texts:VisitsPending", "زيارات المريض بانتظار endpoint")}
            message={localize(
              "Patients:Texts:VisitsPendingBody",
              "محتاجين Visit مرتبط بالـ PatientId عشان نعرض تشخيص وعلاج كل زيارة هنا.",
            )}
            endpoints={["GET /api/app/visit?PatientId={id}"]}
          />
        </section>
      </div>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "—";

  try {
    return new Date(value).toLocaleDateString("ar-EG");
  } catch {
    return "—";
  }
}

function Info({ icon: I, v, ltr }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-secondary/60 px-3 py-2">
      <I className="h-4 w-4 text-primary" />
      <span dir={ltr ? "ltr" : undefined}>{v || "—"}</span>
    </div>
  );
}
