import { CrudPage } from "@/components/shared/CrudPage";
import { money } from "@/lib/labels";
import { useLocalization } from "@/context/LocalizationContext";
import CreateServiceModal from "@/pages/Services/CreateServiceModal";
import EditServiceModal from "@/pages/Services/EditServiceModal";

export default function ServicesPage() {
  const { localize } = useLocalization("Services");
  return (
    <CrudPage
      CreateModal={CreateServiceModal}
      EditModal={EditServiceModal}
      title="Services:Texts:ServicesAndPrices"
      subtitle="Services:Texts:ServicesOfferedAtTheClinicWithTheirPrices"
      table="services"
      addLabel="Services:Texts:AddService"
      defaults={{ active: true, duration_minutes: 30 }}
      fields={[
        { name: "name", label: "Services:Texts:ServiceName", required: true },
        { name: "price", label: "Services:Texts:PriceSAR", type: "number", required: true },
        { name: "duration_minutes", label: "Services:Texts:DurationMinutes", type: "number" },
        { name: "active", label: "Services:Texts:Available", type: "switch" },
        { name: "description", label: "Services:Texts:Description", type: "textarea" },
      ]}
      columns={[
        { label: "Services:Texts:Service", render: (r) => <span className="font-medium">{r.name}</span> },
        { label: "Services:Texts:Description", render: (r) => <span className="text-muted-foreground">{r.description}</span> },
        { label: "Services:Texts:Price", render: (r) => <span className="font-semibold text-primary">{money(r.price)}</span> },
        { label: "Services:Texts:Duration", render: (r) => `${r.duration_minutes} ${localize("Services:Texts:Minutes")}` },
        { label: "Services:Texts:Status", render: (r) => (r.active ? localize("Services:Texts:Available") : localize("Services:Texts:Suspended")) },
      ]}
    />
  );
}
