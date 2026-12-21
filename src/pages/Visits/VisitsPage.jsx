import { CrudPage, useOptions } from "@/components/shared/CrudPage";
import { useTable } from "@/lib/mock-db";
import { money } from "@/lib/labels";
import CreateVisitModal from "@/pages/Visits/CreateVisitModal";
import EditVisitModal from "@/pages/Visits/EditVisitModal";

export default function VisitsPage() {
  const patients = useOptions("patients");
  const doctors = useOptions("doctors");
  const services = useOptions("services");
  const pList = useTable("patients");
  const dList = useTable("doctors");
  const name = (opts, id) => opts.find((o) => o.value === id)?.label ?? "—";

  return (
    <CrudPage
      CreateModal={CreateVisitModal}
      EditModal={EditVisitModal}
      title="Visits:Texts:DoctorSVisitRecord"
      subtitle="Visits:Texts:RecordDiagnosisAndTreatmentForEachVisit"
      table="visits"
      addLabel="Visits:Texts:RecordVisit"
      sort={(a, b) => b.visit_date.localeCompare(a.visit_date)}
      searchKeys={["diagnosis", "treatment", "_patient"]}
      defaults={{ visit_date: new Date().toISOString().slice(0, 10), cost: 0 }}
      fields={[
        { name: "patient_id", label: "Visits:Texts:Patient", type: "select", options: patients, required: true },
        { name: "doctor_id", label: "Visits:Texts:Doctor", type: "select", options: doctors },
        { name: "service_id", label: "Visits:Texts:Service", type: "select", options: services },
        { name: "visit_date", label: "Visits:Texts:VisitDate", type: "date", required: true },
        { name: "cost", label: "Visits:Texts:Cost", type: "number" },
        { name: "diagnosis", label: "Visits:Texts:Diagnosis", type: "textarea" },
        { name: "treatment", label: "Visits:Texts:Treatment", type: "textarea" },
        { name: "notes", label: "Visits:Texts:DoctorSNotes", type: "textarea" },
      ]}
      columns={[
        { label: "Visits:Texts:Date", render: (r) => <span dir="ltr">{r.visit_date}</span> },
        { label: "Visits:Texts:Patient", render: (r) => <span className="font-medium">{pList.find((p) => p.id === r.patient_id)?.full_name ?? "—"}</span> },
        { label: "Visits:Texts:Doctor", render: (r) => dList.find((d) => d.id === r.doctor_id)?.name ?? "—" },
        { label: "Visits:Texts:Service", render: (r) => name(services, r.service_id) },
        { label: "Visits:Texts:Diagnosis", render: (r) => r.diagnosis },
        { label: "Visits:Texts:Treatment", render: (r) => r.treatment },
        { label: "Visits:Texts:Cost", render: (r) => money(r.cost) },
      ]}
    />
  );
}
