import { useCallback,useEffect,useState } from "react";
import { RefreshCw,Search,ChevronRight,ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { DoctorService } from "@/services/DoctorService";
import { SpecialtyService } from "@/services/SpecialtyService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalization } from "@/context/LocalizationContext";
const SIZE=10;
export default function DoctorsPage(){
 const {localize,direction}=useLocalization();
 const [items,setItems]=useState([]),[specialties,setSpecialties]=useState([]),[total,setTotal]=useState(0),[loading,setLoading]=useState(true);
 const [filter,setFilter]=useState(""),[specialtyId,setSpecialtyId]=useState(""),[gender,setGender]=useState(""),[sorting,setSorting]=useState("FullName"),[page,setPage]=useState(0);
 const loadSpecialties=useCallback(async()=>{try{const r=await SpecialtyService.getList({maxResultCount:100,sorting:"Title"});setSpecialties(r.items||[]);}catch(e){toast.error(e?.message||localize("تعذر تحميل التخصصات"));}},[localize]);
 const load=useCallback(async()=>{setLoading(true);try{const r=await DoctorService.getList({filter:filter.trim()||undefined,specialtyId:specialtyId||undefined,gender:gender?Number(gender):undefined,sorting,skipCount:page*SIZE,maxResultCount:SIZE});setItems(r.items||[]);setTotal(r.totalCount||0);}catch(e){toast.error(e?.message||localize("تعذر تحميل الأطباء"));}finally{setLoading(false);}},[filter,specialtyId,gender,sorting,page,localize]);
 useEffect(()=>{void loadSpecialties();},[loadSpecialties]);useEffect(()=>{void load();},[load]);
 const pages=Math.max(1,Math.ceil(total/SIZE)),update=setter=>e=>{setter(e.target.value);setPage(0);};
 return <div className="space-y-6" dir={direction}>
  <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">{localize("إدارة الأطباء")}</h1><p className="mt-1 text-sm text-muted-foreground">{localize("عرض الأطباء والتخصصات المسجلة في النظام.")}</p></div><Button variant="outline" onClick={()=>{void loadSpecialties();void load();}} disabled={loading}><RefreshCw className="ml-2 h-4 w-4"/>{localize("تحديث")}</Button></div>
  <div className="flex flex-wrap gap-3 rounded-2xl border bg-card p-4"><div className="relative min-w-52 flex-1"><Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground"/><Input value={filter} onChange={update(setFilter)} placeholder={localize("ابحث باسم الطبيب...")} className="pr-9"/></div>
   <select value={specialtyId} onChange={update(setSpecialtyId)} className="h-10 min-w-44 rounded-md border bg-background px-3 text-sm"><option value="">{localize("كل التخصصات")}</option>{specialties.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select>
   <select value={gender} onChange={update(setGender)} className="h-10 rounded-md border bg-background px-3 text-sm"><option value="">{localize("كل الأنواع")}</option><option value="1">{localize("ذكر")}</option><option value="2">{localize("أنثى")}</option></select>
   <select value={sorting} onChange={update(setSorting)} className="h-10 rounded-md border bg-background px-3 text-sm"><option value="FullName">{localize("الاسم تصاعدي")}</option><option value="FullName DESC">{localize("الاسم تنازلي")}</option><option value="CreationTime DESC">{localize("الأحدث أولاً")}</option><option value="CreationTime">{localize("الأقدم أولاً")}</option></select></div>
  <div className="overflow-hidden rounded-2xl border bg-card"><div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-secondary/60"><tr>{["اسم الطبيب","التخصص","رقم الهاتف","النوع","العمر"].map(x=><th key={x} className="px-4 py-3 text-right font-semibold">{localize(x)}</th>)}</tr></thead><tbody>
   {loading?<tr><td colSpan={5} className="p-8 text-center text-muted-foreground">{localize("جارٍ تحميل البيانات...")}</td></tr>:!items.length?<tr><td colSpan={5} className="p-8 text-center text-muted-foreground">{localize("لا توجد نتائج مطابقة.")}</td></tr>:items.map(d=><tr key={d.id} className="border-t hover:bg-muted/40"><td className="px-4 py-3 font-medium">{d.fullName||"—"}</td><td className="px-4 py-3">{d.specialtyTitle||"—"}</td><td className="px-4 py-3" dir="ltr">{d.phoneNumber||"—"}</td><td className="px-4 py-3">{d.gender===1?localize("ذكر"):d.gender===2?localize("أنثى"):"—"}</td><td className="px-4 py-3">{d.age||"—"}</td></tr>)}
  </tbody></table></div></div>
  <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground">{localize("إجمالي النتائج")}: {total} · {localize("الصفحة")} {page+1} {localize("من")} {pages}</p><div className="flex gap-2"><Button variant="outline" size="sm" disabled={loading||page===0} onClick={()=>setPage(p=>p-1)}><ChevronRight className="ml-1 h-4 w-4"/>{localize("السابق")}</Button><Button variant="outline" size="sm" disabled={loading||page+1>=pages} onClick={()=>setPage(p=>p+1)}>{localize("التالي")}<ChevronLeft className="mr-1 h-4 w-4"/></Button></div></div>
 </div>;
}