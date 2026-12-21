import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Send, Save, Copy, Bot } from "lucide-react";
import { toast } from "sonner";
import { CrudPage } from "@/components/CrudPage";
import { db, useSettings } from "@/lib/mock-db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WEBHOOK_EVENTS } from "@/lib/webhooks";

export const Route = createFileRoute("/_panel/integrations")({
  head: () => ({
    meta: [
      { title: "إعدادات الربط N8N | عيادة الابتسامة" },
      { name: "description", content: "إدارة روابط Webhook وإعدادات API للربط مع وكيل الذكاء الاصطناعي عبر N8N." },
      { property: "og:title", content: "إعدادات الربط | عيادة الابتسامة" },
      { property: "og:description", content: "روابط Webhook و API للوكيل الذكي." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Integrations,
});

const ENDPOINTS = [
  ["POST", "/agent/register-patient", "تسجيل ملف مريض جديد"],
  ["POST", "/agent/book", "حجز موعد"],
  ["POST", "/agent/confirm", "تأكيد موعد"],
  ["POST", "/agent/cancel", "إلغاء موعد"],
  ["GET", "/agent/availability?date=", "الأوقات المتاحة"],
  ["GET", "/agent/services", "قائمة الخدمات والأسعار"],
];

function Integrations() {
  const settings = useSettings();
  const [s, setS] = useState(settings);
  useEffect(() => setS(settings), [settings]);

  const test = async (url: string, event: string) => {
    if (!url) return void toast.error("أدخل الرابط أولاً");
    try {
      await fetch(url, { method: "POST", mode: "no-cors", headers: { "content-type": "application/json" }, body: JSON.stringify({ event, test: true, sent_at: new Date().toISOString() }) });
      toast.success("تم إرسال طلب تجريبي");
    } catch {
      toast.error("تعذّر الوصول إلى الرابط");
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-l from-primary to-sidebar p-6 text-primary-foreground">
        <Bot className="h-10 w-10" />
        <div>
          <h1 className="text-2xl font-bold">الربط مع وكيل الذكاء الاصطناعي (N8N)</h1>
          <p className="text-sm opacity-90">كل الروابط هنا قابلة للتعديل في أي وقت بدون تغيير الكود.</p>
        </div>
      </div>

      <CrudPage
        title="روابط Webhook"
        subtitle="يرسل النظام الحدث إلى الرابط المحدد عند وقوعه"
        table="webhooks"
        addLabel="إضافة رابط"
        defaults={{ active: true, event: "appointment.created" }}
        searchKeys={["name", "url"]}
        fields={[
          { name: "name", label: "الاسم", required: true },
          { name: "event", label: "الحدث", type: "select", options: WEBHOOK_EVENTS, required: true },
          { name: "url", label: "رابط Webhook من N8N", type: "url", full: true },
          { name: "active", label: "مفعّل", type: "switch" },
        ]}
        columns={[
          { label: "الاسم", render: (r) => <span className="font-medium">{r.name}</span> },
          { label: "الحدث", render: (r) => <code className="rounded bg-muted px-1.5 py-0.5 text-xs" dir="ltr">{r.event}</code> },
          { label: "الرابط", render: (r) => <span dir="ltr" className="block max-w-xs truncate text-xs text-muted-foreground">{r.url || "— غير محدد —"}</span> },
          { label: "الحالة", render: (r) => (r.active ? <span className="text-success">مفعّل</span> : <span className="text-muted-foreground">متوقف</span>) },
        ]}
        extraActions={(r) => (
          <Button size="icon" variant="ghost" title="إرسال تجريبي" onClick={() => test(r.url, r.event)}><Send className="h-4 w-4 text-primary" /></Button>
        )}
      />

      <section className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">إعدادات API (للطلبات القادمة من الوكيل)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label>الرابط الأساسي (Base URL)</Label><Input dir="ltr" value={s.base_url} onChange={(e) => setS({ ...s, base_url: e.target.value })} /></div>
          <div className="space-y-1.5">
            <Label>مفتاح API</Label>
            <div className="flex gap-2">
              <Input dir="ltr" value={s.api_key} onChange={(e) => setS({ ...s, api_key: e.target.value })} />
              <Button variant="outline" size="icon" onClick={() => { navigator.clipboard.writeText(s.api_key); toast.success("تم النسخ"); }}><Copy className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
        <Button onClick={() => { db.saveSettings(s); toast.success("تم حفظ الإعدادات"); }}><Save className="h-4 w-4" />حفظ</Button>

        <div className="mt-4 overflow-hidden rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60"><tr><th className="px-4 py-2 text-start">الطريقة</th><th className="px-4 py-2 text-start">المسار</th><th className="px-4 py-2 text-start">الوظيفة</th></tr></thead>
            <tbody>
              {ENDPOINTS.map(([m, path, d]) => (
                <tr key={path} className="border-t">
                  <td className="px-4 py-2"><span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{m}</span></td>
                  <td className="px-4 py-2 font-mono text-xs" dir="ltr">{s.base_url}{path}</td>
                  <td className="px-4 py-2">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground">هذه المسارات مجهّزة للتصميم فقط، وتصبح فعّالة عند ربط الخادم الخلفي. يرسل الوكيل المفتاح في الترويسة <code dir="ltr">x-api-key</code>.</p>
      </section>
    </div>
  );
}
