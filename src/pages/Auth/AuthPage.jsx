import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { db } from "@/lib/mock-db";
import { toast } from "sonner";
import { useNavigation } from "@/context/NavigationContext";
import AppLink from "@/components/AppLink";

// Mock login: replace with a real auth call when the backend is ready.
export default function AuthPage() {
  const { navigate } = useNavigation();
  const [f, setF] = useState({ email: "", password: "", full_name: "", phone: "" });
  const set = (k) => (e) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const signUp = () => {
    if (!f.full_name || !f.phone) return void toast.error("الاسم ورقم الجوال مطلوبان");
    db.create("patients", {
      full_name: f.full_name,
      phone: f.phone,
      email: f.email,
    });
    toast.success("تم إنشاء ملف المريض");
    navigate("dashboard");
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-secondary via-background to-accent px-4">
      <div className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-xl">
        <AppLink
          to="/"
          className="mb-6 flex items-center justify-center gap-2 font-display text-xl font-bold"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </span>
          عيادة الابتسامة
        </AppLink>
        <Tabs defaultValue="in" dir="rtl">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="in">تسجيل الدخول</TabsTrigger>
            <TabsTrigger value="up">تسجيل مريض جديد</TabsTrigger>
          </TabsList>
          <TabsContent value="in" className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label>البريد الإلكتروني</Label>
              <Input dir="ltr" type="email" value={f.email} onChange={set("email")} />
            </div>
            <div className="space-y-1.5">
              <Label>كلمة المرور</Label>
              <Input dir="ltr" type="password" value={f.password} onChange={set("password")} />
            </div>
            <Button className="w-full" onClick={() => navigate("dashboard")}>
              دخول
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              وضع تجريبي: أي بيانات تعمل للدخول.
            </p>
          </TabsContent>
          <TabsContent value="up" className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label>الاسم الكامل</Label>
              <Input value={f.full_name} onChange={set("full_name")} />
            </div>
            <div className="space-y-1.5">
              <Label>رقم الجوال</Label>
              <Input dir="ltr" type="tel" value={f.phone} onChange={set("phone")} />
            </div>
            <div className="space-y-1.5">
              <Label>البريد الإلكتروني</Label>
              <Input dir="ltr" type="email" value={f.email} onChange={set("email")} />
            </div>
            <div className="space-y-1.5">
              <Label>كلمة المرور</Label>
              <Input dir="ltr" type="password" value={f.password} onChange={set("password")} />
            </div>
            <Button className="w-full" onClick={signUp}>
              إنشاء الملف
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
