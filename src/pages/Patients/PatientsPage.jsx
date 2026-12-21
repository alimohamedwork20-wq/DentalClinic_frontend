import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Search,
  ChevronRight,
  ChevronLeft,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PatientService } from "@/services/PatientService";
import { UserService } from "@/services/UserService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalization } from "@/context/LocalizationContext";
const SIZE = 10,
  EMPTY = { fullName: "", phone: "", address: "", gender: "1", dateOfBirth: "" };
const field = "h-10 w-full rounded-md border bg-background px-3 text-sm";
export default function PatientsPage() {
  const { localize, direction } = useLocalization("Patients");
  const [items, setItems] = useState([]),
    [total, setTotal] = useState(0),
    [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(""),
    [gender, setGender] = useState(""),
    [sorting, setSorting] = useState("FullName"),
    [page, setPage] = useState(0);
  const [dialog, setDialog] = useState(false),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState(EMPTY),
    [saving, setSaving] = useState(false),
    [deleting, setDeleting] = useState(null);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await PatientService.getList({
        filter: filter.trim() || undefined,
        gender: gender ? Number(gender) : undefined,
        sorting,
        skipCount: page * SIZE,
        maxResultCount: SIZE,
      });
      setItems(r.items || []);
      setTotal(r.totalCount || 0);
    } catch (e) {
      toast.error(e?.message || localize("Patients:Texts:UnableToLoadPatients"));
    } finally {
      setLoading(false);
    }
  }, [filter, gender, sorting, page, localize]);
  useEffect(() => {
    void load();
  }, [load]);
  const pages = Math.max(1, Math.ceil(total / SIZE)),
    update = (setter) => (e) => {
      setter(e.target.value);
      setPage(0);
    };
  const open = (p = null) => {
    setEditing(p);
    setForm(
      p
        ? {
            fullName: p.fullName || "",
            phone: p.phone || p.phoneNumber || "",
            address: p.address || "",
            gender: String(p.gender || 1),
            dateOfBirth: p.dateOfBirth ? p.dateOfBirth.slice(0, 10) : "",
          }
        : { ...EMPTY },
    );
    setDialog(true);
  };
  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        gender: Number(form.gender),
        dateOfBirth: form.dateOfBirth ? new Date(form.dateOfBirth).toISOString() : null,
      };
      if (editing) await PatientService.update(editing.id, payload);
      else await PatientService.create(payload);
      toast.success(localize(editing ? "Patients:Texts:PatientDataModified" : "Patients:Texts:PatientAdded"));
      setDialog(false);
      await load();
    } catch (e) {
      toast.error(e?.message || localize("Patients:Texts:CouldNotSavePatientData"));
    } finally {
      setSaving(false);
    }
  };
  const remove = async (p) => {
    if (!window.confirm(localize("Patients:Texts:AreYouSureYouWantToDeleteThisPatient"))) return;
    setDeleting(p.id);
    try {
      if (p.userId) await PatientService.remove(p.id);
      toast.success(localize("Patients:Texts:PatientDeleted"));
      if (items.length === 1 && page > 0) setPage((v) => v - 1);
      else await load();
    } catch (e) {
      toast.error(e?.message || localize("Patients:Texts:CouldNotDeleteThePatient"));
    } finally {
      setDeleting(null);
    }
  };
  return (
    <div className="space-y-6" dir={direction}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{localize("Patients:Texts:PatientManagement")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {localize("Patients:Texts:AddEditAndDeletePatientRecords")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => open()}>
            <Plus className="ml-2 h-4 w-4" />
            {localize("Patients:Texts:AddPatient")}
          </Button>
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className="ml-2 h-4 w-4" />
            {localize("Patients:Texts:Update")}
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 rounded-2xl border bg-card p-4">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={filter}
            onChange={update(setFilter)}
            placeholder={localize("Patients:Texts:SearchByPatientName")}
            className="pr-9"
          />
        </div>
        <select value={gender} onChange={update(setGender)} className={field + " w-auto"}>
          <option value="">{localize("Patients:Texts:AllTypes")}</option>
          <option value="1">{localize("Patients:Texts:Male")}</option>
          <option value="2">{localize("Patients:Texts:Female")}</option>
        </select>
        <select value={sorting} onChange={update(setSorting)} className={field + " w-auto"}>
          <option value="FullName">{localize("Patients:Texts:NameAscending")}</option>
          <option value="FullName DESC">{localize("Patients:Texts:NameDescending")}</option>
          <option value="CreationTime DESC">{localize("Patients:Texts:NewestFirst")}</option>
          <option value="CreationTime">{localize("Patients:Texts:OldestFirst")}</option>
        </select>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60">
              <tr>
                {["Patients:Texts:PatientName", "Patients:Texts:Type", "Patients:Texts:PhoneNumber", "Patients:Texts:Address", "Patients:Texts:DateOfBirth", "Patients:Texts:Procedures"].map(
                  (x) => (
                    <th key={x} className="px-4 py-3 text-right font-semibold">
                      {localize(x)}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {localize("Patients:Texts:LoadingData")}
                  </td>
                </tr>
              ) : !items.length ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {localize("Patients:Texts:NoMatchingResults")}
                  </td>
                </tr>
              ) : (
                items.map((p) => (
                  <tr key={p.id} className="border-t hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{p.fullName || "—"}</td>
                    <td className="px-4 py-3">
                      {p.gender === 1 ? localize("Patients:Texts:Male") : p.gender === 2 ? localize("Patients:Texts:Female") : "—"}
                    </td>
                    <td className="px-4 py-3" dir="ltr">
                      {p.phone || p.phoneNumber || "—"}
                    </td>
                    <td className="px-4 py-3">{p.address || "—"}</td>
                    <td className="px-4 py-3">
                      {p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => open(p)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={deleting === p.id}
                          onClick={() => void remove(p)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {localize("Patients:Texts:TotalResults")}: {total} · {localize("Patients:Texts:Page")} {page + 1} {localize("Patients:Texts:From")}{" "}
          {pages}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={loading || page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronRight className="ml-1 h-4 w-4" />
            {localize("Patients:Texts:Previous")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={loading || page + 1 >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            {localize("Patients:Texts:Next")}
            <ChevronLeft className="mr-1 h-4 w-4" />
          </Button>
        </div>
      </div>
      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDialog(false);
          }}
        >
          <form
            onSubmit={save}
            className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border bg-card p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {localize(editing ? "Patients:Texts:EditPatientData" : "Patients:Texts:AddPatient")}
              </h2>
              <button type="button" onClick={() => setDialog(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                {localize("Patients:Texts:FullName")}
                <Input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm">
                {localize("Patients:Texts:PhoneNumber")}
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm">
                {localize("Patients:Texts:Type")}
                <select
                  required
                  className={field}
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                >
                  <option value="1">{localize("Patients:Texts:Male")}</option>
                  <option value="2">{localize("Patients:Texts:Female")}</option>
                </select>
              </label>
              <label className="space-y-1 text-sm">
                {localize("Patients:Texts:DateOfBirth")}
                <Input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm sm:col-span-2">
                {localize("Patients:Texts:Address")}
                <Input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialog(false)}>
                {localize("Patients:Texts:Cancel")}
              </Button>
              <Button type="submit" disabled={saving}>
                {localize(saving ? "Patients:Texts:Saving" : "Patients:Texts:Save")}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
