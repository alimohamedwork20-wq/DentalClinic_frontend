import { ChevronLeft, ChevronRight, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n";
import { useDoctors } from "./useDoctors";
import { ResetPasswordLinkDialog } from "./components/ResetPasswordLinkDialog";

const fieldClass = "h-10 w-full rounded-md border bg-background px-3 text-sm";

export default function DoctorsPage() {
  const { t, dir } = useI18n();
  const d = useDoctors();
  const label = (key: string, ar: string, en: string) => t(`Doctors:Texts:${key}`, ar, en);
  return (
    <div className="space-y-6" dir={dir}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{label("DoctorManagement", "إدارة الأطباء", "Doctors management")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{label("AddEditAndDeleteDoctorData", "إضافة وتعديل وحذف بيانات الأطباء", "Add, edit and delete doctor data")}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={d.openCreate}><Plus className="me-2 h-4 w-4" />{label("AddDoctor", "إضافة طبيب", "Add doctor")}</Button>
          <Button variant="outline" disabled={d.loading} onClick={() => { void d.loadSpecialties(); void d.load(); }}><RefreshCw className="me-2 h-4 w-4" />{label("Update", "تحديث", "Refresh")}</Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border bg-card p-4">
        <div className="relative min-w-52 flex-1">
          <Search className="absolute start-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input value={d.filter} onChange={d.updateFilter(d.setFilter)} placeholder={label("SearchByDoctorName", "ابحث باسم الطبيب", "Search by doctor name")} className="ps-9" />
        </div>
        <select value={d.specialtyId} onChange={d.updateFilter(d.setSpecialtyId)} className={fieldClass + " w-auto min-w-44"}>
          <option value="">{label("AllSpecialties", "كل التخصصات", "All specialties")}</option>
          {d.specialties.map((specialty) => <option key={specialty.id} value={specialty.id}>{specialty.title}</option>)}
        </select>
        <select value={d.gender} onChange={d.updateFilter(d.setGender)} className={fieldClass + " w-auto"}>
          <option value="">{label("AllTypes", "كل الأنواع", "All types")}</option>
          <option value="1">{label("Male", "ذكر", "Male")}</option>
          <option value="2">{label("Female", "أنثى", "Female")}</option>
        </select>
        <select value={d.sorting} onChange={d.updateFilter(d.setSorting)} className={fieldClass + " w-auto"}>
          <option value="FullName">{label("NameAscending", "الاسم تصاعديًا", "Name ascending")}</option>
          <option value="FullName DESC">{label("NameDescending", "الاسم تنازليًا", "Name descending")}</option>
          <option value="CreationTime DESC">{label("NewestFirst", "الأحدث أولًا", "Newest first")}</option>
          <option value="CreationTime">{label("OldestFirst", "الأقدم أولًا", "Oldest first")}</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60"><tr>
              {["DoctorName", "Specialty", "PhoneNumber", "Type", "Age", "Procedures"].map((key) => <th key={key} className="px-4 py-3 text-start font-semibold">{label(key, ({DoctorName:"اسم الطبيب",Specialty:"التخصص",PhoneNumber:"رقم الهاتف",Type:"النوع",Age:"العمر",Procedures:"الإجراءات"} as Record<string,string>)[key], ({DoctorName:"Doctor name",Specialty:"Specialty",PhoneNumber:"Phone number",Type:"Gender",Age:"Age",Procedures:"Actions"} as Record<string,string>)[key])}</th>)}
            </tr></thead>
            <tbody>
              {d.loading ? <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{label("LoadingData", "جارٍ تحميل البيانات...", "Loading data...")}</td></tr>
                : !d.items.length ? <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{label("NoMatchingResults", "لا توجد نتائج مطابقة", "No matching results")}</td></tr>
                : d.items.map((doctor) => <tr key={doctor.id} className="border-t hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{doctor.fullName || "—"}</td>
                  <td className="px-4 py-3">{doctor.specialtyTitle || "—"}</td>
                  <td className="px-4 py-3" dir="ltr">{doctor.phoneNumber || "—"}</td>
                  <td className="px-4 py-3">{doctor.gender === 1 ? label("Male", "ذكر", "Male") : doctor.gender === 2 ? label("Female", "أنثى", "Female") : "—"}</td>
                  <td className="px-4 py-3">{doctor.age || "—"}</td>
                  <td className="px-4 py-3"><div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => d.openEdit(doctor)} aria-label={label("EditDoctorData", "تعديل الطبيب", "Edit doctor")}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="destructive" disabled={d.deleting === doctor.id} onClick={() => void d.remove(doctor)} aria-label={label("Delete", "حذف", "Delete")}><Trash2 className="h-4 w-4" /></Button>
                  </div></td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label("TotalResults", "إجمالي النتائج", "Total results")}: {d.total} · {label("Page", "صفحة", "Page")} {d.page + 1} {label("From", "من", "of")} {d.pages}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={d.loading || d.page === 0} onClick={() => d.setPage((p) => p - 1)}><ChevronRight className="me-1 h-4 w-4" />{label("Previous", "السابق", "Previous")}</Button>
          <Button variant="outline" size="sm" disabled={d.loading || d.page + 1 >= d.pages} onClick={() => d.setPage((p) => p + 1)}>{label("Next", "التالي", "Next")}<ChevronLeft className="ms-1 h-4 w-4" /></Button>
        </div>
      </div>

      {d.resetPasswordLink && <ResetPasswordLinkDialog link={d.resetPasswordLink} onClose={() => d.setResetPasswordLink("")} />}

      {d.dialogOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) d.setDialogOpen(false); }}>
        <form onSubmit={d.save} className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border bg-card p-6 shadow-xl">
          <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{d.editing ? label("EditDoctorData", "تعديل بيانات الطبيب", "Edit doctor") : label("AddDoctor", "إضافة طبيب", "Add doctor")}</h2><button type="button" onClick={() => d.setDialogOpen(false)} aria-label={label("Close", "إغلاق", "Close")}><X className="h-5 w-5" /></button></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm">{label("FullName", "الاسم بالكامل", "Full name")}<Input required value={d.form.fullName} onChange={(e) => d.setForm({...d.form, fullName:e.target.value})} /></label>
            <label className="space-y-1 text-sm">{label("PhoneNumber", "رقم الهاتف", "Phone number")}<Input value={d.form.phoneNumber} onChange={(e) => d.setForm({...d.form, phoneNumber:e.target.value})} /></label>
            <label className="space-y-1 text-sm">{label("UserName", "اسم المستخدم", "Username")}<Input required={!d.editing} value={d.form.userName} onChange={(e) => d.setForm({...d.form, userName:e.target.value})} /></label>
            <label className="space-y-1 text-sm">{label("Email", "البريد الإلكتروني", "Email")}<Input type="email" required={!d.editing} value={d.form.email} onChange={(e) => d.setForm({...d.form, email:e.target.value})} /></label>
            <label className="space-y-1 text-sm">{label("Age", "العمر", "Age")}<Input type="number" min="1" required value={d.form.age} onChange={(e) => d.setForm({...d.form, age:e.target.value})} /></label>
            <label className="space-y-1 text-sm">{label("Type", "النوع", "Gender")}<select required className={fieldClass} value={d.form.gender} onChange={(e) => d.setForm({...d.form, gender:e.target.value})}><option value="1">{label("Male", "ذكر", "Male")}</option><option value="2">{label("Female", "أنثى", "Female")}</option></select></label>
            <label className="space-y-1 text-sm">{label("Specialty", "التخصص", "Specialty")}<select required className={fieldClass} value={d.form.specialtyId} onChange={(e) => d.setForm({...d.form, specialtyId:e.target.value})}><option value="">{label("SelectTheSpecialty", "اختر التخصص", "Select specialty")}</option>{d.specialties.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
            <label className="space-y-1 text-sm sm:col-span-2">{label("About", "نبذة", "About")}<textarea rows={3} className="w-full rounded-md border bg-background p-3 text-sm" value={d.form.bio} onChange={(e) => d.setForm({...d.form, bio:e.target.value})} /></label>
          </div>
          {d.editing && <p className="text-xs text-muted-foreground">{label("ModifyingTheDoctorFromThisScreenDoesNotChangeTheLoginData", "تعديل الطبيب من هذه الشاشة لا يغير بيانات تسجيل الدخول.", "Editing the doctor here does not change login credentials.")}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => d.setDialogOpen(false)}>{label("Cancel", "إلغاء", "Cancel")}</Button><Button type="submit" disabled={d.saving}>{d.saving ? label("Saving", "جارٍ الحفظ...", "Saving...") : label("Save", "حفظ", "Save")}</Button></div>
        </form>
      </div>}
    </div>
  );
}
