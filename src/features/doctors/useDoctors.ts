import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { doctorsService } from "./doctors.service";
import { EMPTY_DOCTOR_FORM, type Doctor, type DoctorForm, type Specialty } from "./doctors.types";

const PAGE_SIZE = 10;

export function useDoctors() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<Doctor[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [specialtyId, setSpecialtyId] = useState("");
  const [gender, setGender] = useState("");
  const [sorting, setSorting] = useState("FullName");
  const [page, setPage] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState<DoctorForm>(EMPTY_DOCTOR_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [resetPasswordLink, setResetPasswordLink] = useState("");

  const loadSpecialties = useCallback(async () => {
    try {
      const result = await doctorsService.getSpecialties();
      setSpecialties(result.items ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Doctors:Texts:UnableToLoadSpecialties", "تعذر تحميل التخصصات", "Unable to load specialties"));
    }
  }, [lang]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await doctorsService.getList({
        filter: filter.trim() || undefined,
        specialtyId: specialtyId || undefined,
        gender: gender ? Number(gender) : undefined,
        sorting,
        skipCount: page * PAGE_SIZE,
        maxResultCount: PAGE_SIZE,
      });
      setItems(result.items ?? []);
      setTotal(result.totalCount ?? 0);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Doctors:Texts:UnableToLoadDoctors", "تعذر تحميل الأطباء", "Unable to load doctors"));
    } finally {
      setLoading(false);
    }
  }, [filter, specialtyId, gender, sorting, page, lang]);

  useEffect(() => { void loadSpecialties(); }, [loadSpecialties]);
  useEffect(() => { void load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_DOCTOR_FORM });
    setDialogOpen(true);
  };

  const openEdit = (doctor: Doctor) => {
    setEditing(doctor);
    setForm({
      ...EMPTY_DOCTOR_FORM,
      fullName: doctor.fullName ?? "",
      userName: doctor.userName ?? "",
      email: doctor.email ?? "",
      phoneNumber: doctor.phoneNumber ?? "",
      age: String(doctor.age ?? ""),
      gender: String(doctor.gender || 1),
      specialtyId: doctor.specialtyId ?? "",
      bio: doctor.bio ?? "",
    });
    setDialogOpen(true);
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        age: Number(form.age),
        password: form.password,
        gender: Number(form.gender),
        specialtyId: form.specialtyId,
        bio: form.bio.trim() || null,
        userName: form.userName.trim() || null,
        email: form.email.trim() || null,
      };
      if (!editing) {
        const created = await doctorsService.create(payload) as { userId?: string; doctor?: { userId?: string }; id?: string };
        const userId = created?.userId || created?.doctor?.userId || created?.id;
        if (!userId) throw new Error(t("Doctors:Texts:DoctorCreatedButUserIDWasNotReceivedFromTheResponse", "تم إنشاء الطبيب لكن لم يصل معرف المستخدم", "Doctor created but user ID was not returned"));
        const token = await doctorsService.generateResetToken(userId) as { userId?: string; resetToken?: string };
        if (!token?.userId || !token?.resetToken) throw new Error(t("Doctors:Texts:DoctorCreatedButFailedToCreatePasswordSetupLink", "تم إنشاء الطبيب لكن تعذر إنشاء رابط كلمة المرور", "Doctor created but password setup link could not be created"));
        setResetPasswordLink(new URL(`/set-password/${encodeURIComponent(token.resetToken)}/${encodeURIComponent(token.userId)}`, window.location.origin).toString());
        toast.success(t("Doctors:Texts:DoctorCreatedSuccessfully", "تم إنشاء الطبيب بنجاح", "Doctor created successfully"));
      } else {
        await doctorsService.update(editing.id, payload);
        toast.success(t("Doctors:Texts:DoctorSDataModified", "تم تعديل بيانات الطبيب", "Doctor data updated"));
      }
      setDialogOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Doctors:Texts:CouldNotSaveDoctorData", "تعذر حفظ بيانات الطبيب", "Could not save doctor data"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (doctor: Doctor) => {
    if (!window.confirm(t("Doctors:Texts:AreYouSureYouWantToDeleteThisDoctor", "هل أنت متأكد من حذف الطبيب؟", "Are you sure you want to delete this doctor?"))) return;
    setDeleting(doctor.id);
    try {
      await doctorsService.remove(doctor.id);
      toast.success(t("Doctors:Texts:DoctorDeleted", "تم حذف الطبيب", "Doctor deleted"));
      if (items.length === 1 && page > 0) setPage((current) => current - 1);
      else await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("Doctors:Texts:CouldNotDeleteTheDoctor", "تعذر حذف الطبيب", "Could not delete doctor"));
    } finally {
      setDeleting(null);
    }
  };

  const updateFilter = (setter: (value: string) => void) => (event: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    setter(event.target.value);
    setPage(0);
  };

  return {
    items, specialties, total, loading, filter, setFilter, specialtyId, setSpecialtyId,
    gender, setGender, sorting, setSorting, page, setPage, dialogOpen, setDialogOpen,
    editing, form, setForm, saving, deleting, resetPasswordLink, setResetPasswordLink,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)), load, loadSpecialties,
    openCreate, openEdit, save, remove, updateFilter,
  };
}
