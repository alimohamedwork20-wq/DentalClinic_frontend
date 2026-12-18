import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ChevronRight, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { SpecialtyService } from "@/services/SpecialtyService";
import { Button } from "@/components/ui/button";
import { useLocalization } from "@/context/LocalizationContext";

const SIZE = 10;

export default function SpecialtiesPage() {
  const { localize, direction } = useLocalization();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState("Title");
  const [page, setPage] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await SpecialtyService.getList({
        sorting,
        skipCount: page * SIZE,
        maxResultCount: SIZE,
      });
      setItems(result.items || []);
      setTotal(result.totalCount || 0);
    } catch (error) {
      toast.error(error?.message || localize("تعذر تحميل التخصصات"));
    } finally {
      setLoading(false);
    }
  }, [sorting, page, localize]);

  useEffect(() => { void load(); }, [load]);

  const pages = Math.max(1, Math.ceil(total / SIZE));

  return (
    <div className="space-y-6" dir={direction}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{localize("إدارة التخصصات")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{localize("عرض التخصصات المسجلة في النظام.")}</p>
        </div>
        <Button variant="outline" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="ml-2 h-4 w-4" />{localize("تحديث")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 rounded-2xl border bg-card p-4">
        <select value={sorting} onChange={(event) => { setSorting(event.target.value); setPage(0); }}
          className="h-10 rounded-md border bg-background px-3 text-sm">
          <option value="Title">{localize("الاسم تصاعدي")}</option>
          <option value="Title DESC">{localize("الاسم تنازلي")}</option>
          <option value="CreationTime DESC">{localize("الأحدث أولاً")}</option>
          <option value="CreationTime">{localize("الأقدم أولاً")}</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60"><tr>
              <th className="px-4 py-3 text-right font-semibold">{localize("اسم التخصص")}</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td className="p-8 text-center text-muted-foreground">{localize("جارٍ تحميل البيانات...")}</td></tr>
              ) : !items.length ? (
                <tr><td className="p-8 text-center text-muted-foreground">{localize("لا توجد نتائج مطابقة.")}</td></tr>
              ) : items.map((specialty) => (
                <tr key={specialty.id} className="border-t hover:bg-muted/40">
                  <td className="px-4 py-3 font-medium">{specialty.title || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {localize("إجمالي النتائج")}: {total} · {localize("الصفحة")} {page + 1} {localize("من")} {pages}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled={loading || page === 0} onClick={() => setPage((value) => value - 1)}>
            <ChevronRight className="ml-1 h-4 w-4" />{localize("السابق")}
          </Button>
          <Button variant="outline" size="sm" disabled={loading || page + 1 >= pages} onClick={() => setPage((value) => value + 1)}>
            {localize("التالي")}<ChevronLeft className="mr-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
