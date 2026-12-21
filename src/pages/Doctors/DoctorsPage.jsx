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
import { DoctorService } from "@/services/DoctorService";
import { SpecialtyService } from "@/services/SpecialtyService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ResetPasswordLinkDialog from "@/pages/Doctors/components/ResetPasswordLinkDialog";
import { useLocalization } from "@/context/LocalizationContext";
const SIZE = 10,
  EMPTY = {
    fullName: "",
    userName: "",
    email: "",
    password: "",
    phoneNumber: "",
    age: "",
    gender: "1",
    specialtyId: "",
    bio: "",
  };
const field = "h-10 w-full rounded-md border bg-background px-3 text-sm";
export default function DoctorsPage() {
  const { localize, direction } = useLocalization("Doctors");
  const [items, setItems] = useState([]),
    [specialties, setSpecialties] = useState([]),
    [total, setTotal] = useState(0),
    [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(""),
    [specialtyId, setSpecialtyId] = useState(""),
    [gender, setGender] = useState(""),
    [sorting, setSorting] = useState("FullName"),
    [page, setPage] = useState(0);
  const [dialog, setDialog] = useState(false),
    [editing, setEditing] = useState(null),
    [form, setForm] = useState(EMPTY),
    [saving, setSaving] = useState(false),
    [deleting, setDeleting] = useState(null);
  const [resetPasswordLink, setResetPasswordLink] = useState("");
  const loadSpecialties = useCallback(async () => {
    try {
      const r = await SpecialtyService.getList({ maxResultCount: 100, sorting: "Title" });
      setSpecialties(r.items || []);
    } catch (e) {
      toast.error(e?.message || localize("تعذر تحميل التخصصات"));
    }
  }, [localize]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await DoctorService.getList({
        filter: filter.trim() || undefined,
        specialtyId: specialtyId || undefined,
        gender: gender ? Number(gender) : undefined,
        sorting,
        skipCount: page * SIZE,
        maxResultCount: SIZE,
      });
      setItems(r.items || []);
      setTotal(r.totalCount || 0);
    } catch (e) {
      toast.error(e?.message || localize("تعذر تحميل الأطباء"));
    } finally {
      setLoading(false);
    }
  }, [filter, specialtyId, gender, sorting, page, localize]);

  useEffect(() => {
    void loadSpecialties();
  }, [loadSpecialties]);

  useEffect(() => {
    void load();
  }, [load]);

  const pages = Math.max(1, Math.ceil(total / SIZE)),
    update = (setter) => (e) => {
      setter(e.target.value);
      setPage(0);
    };
  const open = (d = null) => {
    setEditing(d);
    setForm(
      d
        ? {
            fullName: d.fullName || "",
            userName: d.userName || "",
            email: d.email || "",
            password: "",
            phoneNumber: d.phoneNumber || "",
            age: String(d.age ?? ""),
            gender: String(d.gender || 1),
            specialtyId: d.specialtyId || "",
            bio: d.bio || "",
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
        phoneNumber: form.phoneNumber.trim(),
        age: Number(form.age),
        password: form.password,
        gender: Number(form.gender),
        specialtyId: form.specialtyId,
        bio: form.bio.trim() || null,
      };
      if (!editing) {
        Object.assign(payload, {
          userName: form.userName.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        const created = await DoctorService.create(payload);
        const createdUserId = created?.userId || created?.doctor?.userId || created?.id;
        if (!createdUserId)
          throw new Error(localize("تم إنشاء الطبيب لكن لم يصل معرّف المستخدم من الاستجابة."));
        const tokenResult = await DoctorService.generateResetToken(createdUserId);
        if (!tokenResult?.userId || !tokenResult?.resetToken)
          throw new Error(localize("تم إنشاء الطبيب لكن تعذر إنشاء رابط تعيين كلمة المرور."));
        const link = new URL(
          `/set-password/${encodeURIComponent(tokenResult.resetToken)}/${encodeURIComponent(tokenResult.userId)}`,
          window.location.origin,
        ).toString();
        setResetPasswordLink(link);
        setDialog(false);
        toast.success(localize("تم إنشاء الطبيب بنجاح"));
        await load();
      } else {
        payload.userName = form.userName.trim() || null;
        payload.email = form.email.trim() || null;
        await DoctorService.update(editing.id, payload);
        toast.success(localize("تم تعديل بيانات الطبيب"));
        setDialog(false);
        await load();
      }
    } catch (e) {
      toast.error(e?.message || localize("تعذر حفظ بيانات الطبيب"));
    } finally {
      setSaving(false);
    }
  };
  const remove = async (d) => {
    if (!window.confirm(localize("هل أنت متأكد من حذف هذا الطبيب؟"))) return;
    setDeleting(d.id);
    try {
      await DoctorService.remove(d.id);
      toast.success(localize("تم حذف الطبيب"));
      if (items.length === 1 && page > 0) setPage((v) => v - 1);
      else await load();
    } catch (e) {
      toast.error(e?.message || localize("تعذر حذف الطبيب"));
    } finally {
      setDeleting(null);
    }
  };
  return (
    <div className="space-y-6" dir={direction}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{localize("إدارة الأطباء")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {localize("إضافة وتعديل وحذف بيانات الأطباء.")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => open()}>
            <Plus className="ml-2 h-4 w-4" />
            {localize("إضافة طبيب")}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              void loadSpecialties();
              void load();
            }}
            disabled={loading}
          >
            <RefreshCw className="ml-2 h-4 w-4" />
            {localize("تحديث")}
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 rounded-2xl border bg-card p-4">
        <div className="relative min-w-52 flex-1">
          <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            value={filter}
            onChange={update(setFilter)}
            placeholder={localize("ابحث باسم الطبيب...")}
            className="pr-9"
          />
        </div>
        <select
          value={specialtyId}
          onChange={update(setSpecialtyId)}
          className={field + " w-auto min-w-44"}
        >
          <option value="">{localize("كل التخصصات")}</option>
          {specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
        <select value={gender} onChange={update(setGender)} className={field + " w-auto"}>
          <option value="">{localize("كل الأنواع")}</option>
          <option value="1">{localize("ذكر")}</option>
          <option value="2">{localize("أنثى")}</option>
        </select>
        <select value={sorting} onChange={update(setSorting)} className={field + " w-auto"}>
          <option value="FullName">{localize("الاسم تصاعدي")}</option>
          <option value="FullName DESC">{localize("الاسم تنازلي")}</option>
          <option value="CreationTime DESC">{localize("الأحدث أولاً")}</option>
          <option value="CreationTime">{localize("الأقدم أولاً")}</option>
        </select>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60">
              <tr>
                {["اسم الطبيب", "التخصص", "رقم الهاتف", "النوع", "العمر", "الإجراءات"].map((x) => (
                  <th key={x} className="px-4 py-3 text-right font-semibold">
                    {localize(x)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {localize("جارٍ تحميل البيانات...")}
                  </td>
                </tr>
              ) : !items.length ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {localize("لا توجد نتائج مطابقة.")}
                  </td>
                </tr>
              ) : (
                items.map((d) => (
                  <tr key={d.id} className="border-t hover:bg-muted/40">
                    <td className="px-4 py-3 font-medium">{d.fullName || "—"}</td>
                    <td className="px-4 py-3">{d.specialtyTitle || "—"}</td>
                    <td className="px-4 py-3" dir="ltr">
                      {d.phoneNumber || "—"}
                    </td>
                    <td className="px-4 py-3">
                      {d.gender === 1 ? localize("ذكر") : d.gender === 2 ? localize("أنثى") : "—"}
                    </td>
                    <td className="px-4 py-3">{d.age || "—"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => open(d)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={deleting === d.id}
                          onClick={() => void remove(d)}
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
          {localize("إجمالي النتائج")}: {total} · {localize("الصفحة")} {page + 1} {localize("من")}{" "}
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
            {localize("السابق")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={loading || page + 1 >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            {localize("التالي")}
            <ChevronLeft className="mr-1 h-4 w-4" />
          </Button>
        </div>
      </div>
      {resetPasswordLink && (
        <ResetPasswordLinkDialog
          link={resetPasswordLink}
          onClose={() => setResetPasswordLink("")}
        />
      )}
      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDialog(false);
          }}
        >
          <form
            onSubmit={save}
            className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border bg-card p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {localize(editing ? "تعديل بيانات الطبيب" : "إضافة طبيب")}
              </h2>
              <button type="button" onClick={() => setDialog(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                {localize("الاسم الكامل")}
                <Input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm">
                {localize("رقم الهاتف")}
                <Input
                  value={form.phoneNumber}
                  onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm">
                {localize("اسم المستخدم")}
                <Input
                  required={!editing}
                  value={form.userName}
                  onChange={(e) => setForm({ ...form, userName: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm">
                {localize("البريد الإلكتروني")}
                <Input
                  type="email"
                  required={!editing}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm">
                {localize("العمر")}
                <Input
                  type="number"
                  min="1"
                  required
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </label>
              <label className="space-y-1 text-sm">
                {localize("النوع")}
                <select
                  required
                  className={field}
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                >
                  <option value="1">{localize("ذكر")}</option>
                  <option value="2">{localize("أنثى")}</option>
                </select>
              </label>
              <label className="space-y-1 text-sm">
                {localize("التخصص")}
                <select
                  required
                  className={field}
                  value={form.specialtyId}
                  onChange={(e) => setForm({ ...form, specialtyId: e.target.value })}
                >
                  <option value="">{localize("اختر التخصص")}</option>
                  {specialties.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 text-sm sm:col-span-2">
                {localize("نبذة تعريفية")}
                <textarea
                  rows={3}
                  className="w-full rounded-md border bg-background p-3 text-sm"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                />
              </label>
            </div>
            {editing && (
              <p className="text-xs text-muted-foreground">
                {localize("لا يتم تغيير بيانات تسجيل الدخول عند تعديل الطبيب من هذه الشاشة.")}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialog(false)}>
                {localize("إلغاء")}
              </Button>
              <Button type="submit" disabled={saving}>
                {localize(saving ? "جارٍ الحفظ..." : "حفظ")}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
