import { CrudPage } from "@/components/shared/CrudPage";
import { money } from "@/lib/labels";
import CreateServiceModal from "@/pages/Services/CreateServiceModal";
import EditServiceModal from "@/pages/Services/EditServiceModal";

export default function ServicesPage() {
  return (
    <CrudPage
      CreateModal={CreateServiceModal}
      EditModal={EditServiceModal}
      title="الخدمات والأسعار"
      subtitle="الخدمات المقدمة في العيادة مع أسعارها"
      table="services"
      addLabel="إضافة خدمة"
      defaults={{ active: true, duration_minutes: 30 }}
      fields={[
        { name: "name", label: "اسم الخدمة", required: true },
        { name: "price", label: "السعر (ر.س)", type: "number", required: true },
        { name: "duration_minutes", label: "المدة (دقيقة)", type: "number" },
        { name: "active", label: "متاحة", type: "switch" },
        { name: "description", label: "الوصف", type: "textarea" },
      ]}
      columns={[
        { label: "الخدمة", render: (r) => <span className="font-medium">{r.name}</span> },
        { label: "الوصف", render: (r) => <span className="text-muted-foreground">{r.description}</span> },
        { label: "السعر", render: (r) => <span className="font-semibold text-primary">{money(r.price)}</span> },
        { label: "المدة", render: (r) => `${r.duration_minutes} دقيقة` },
        { label: "الحالة", render: (r) => (r.active ? "متاحة" : "موقوفة") },
      ]}
    />
  );
}
