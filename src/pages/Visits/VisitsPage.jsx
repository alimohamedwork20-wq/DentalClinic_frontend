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
      title="سجل زيارات الطبيب"
      subtitle="تدوين التشخيص والعلاج لكل زيارة"
      table="visits"
      addLabel="تسجيل زيارة"
      sort={(a, b) => b.visit_date.localeCompare(a.visit_date)}
      searchKeys={["diagnosis", "treatment", "_patient"]}
      defaults={{ visit_date: new Date().toISOString().slice(0, 10), cost: 0 }}
      fields={[
        { name: "patient_id", label: "المريض", type: "select", options: patients, required: true },
        { name: "doctor_id", label: "الطبيب", type: "select", options: doctors },
        { name: "service_id", label: "الخدمة", type: "select", options: services },
        { name: "visit_date", label: "تاريخ الزيارة", type: "date", required: true },
        { name: "cost", label: "التكلفة", type: "number" },
        { name: "diagnosis", label: "التشخيص", type: "textarea" },
        { name: "treatment", label: "العلاج", type: "textarea" },
        { name: "notes", label: "ملاحظات الطبيب", type: "textarea" },
      ]}
      columns={[
        { label: "التاريخ", render: (r) => <span dir="ltr">{r.visit_date}</span> },
        { label: "المريض", render: (r) => <span className="font-medium">{pList.find((p) => p.id === r.patient_id)?.full_name ?? "—"}</span> },
        { label: "الطبيب", render: (r) => dList.find((d) => d.id === r.doctor_id)?.name ?? "—" },
        { label: "الخدمة", render: (r) => name(services, r.service_id) },
        { label: "التشخيص", render: (r) => r.diagnosis },
        { label: "العلاج", render: (r) => r.treatment },
        { label: "التكلفة", render: (r) => money(r.cost) },
      ]}
    />
  );
}
