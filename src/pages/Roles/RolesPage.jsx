import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { RoleService } from "@/services/RoleService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useLocalization } from "@/context/LocalizationContext";
import { PERMISSIONS, useAuthorization } from "@/services/Authorization";

export default function RolesPage() {
  const { localize, direction } = useLocalization();
  const { can } = useAuthorization();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [name, setName] = useState("");
  const [isDefault, setIsDefault] = useState(false);
  const [isPublic, setIsPublic] = useState(false);

  // Load roles
  const load = useCallback(async () => {
    setLoading(true);

    try {
      const result = await RoleService.getList({
        maxResultCount: 100,
      });

      setRoles(result.items ?? []);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : localize("تعذر تحميل الأدوار"));
    } finally {
      setLoading(false);
    }
  }, [localize]);

  useEffect(() => {
    void load();
  }, [load]);

  // Create
  const startCreate = () => {
    setEditing(null);
    setName("");
    setIsDefault(false);
    setIsPublic(false);
    setOpen(true);
  };

  // Edit
  const startEdit = (role) => {
    setEditing(role);
    setName(role.name || "");
    setIsDefault(role.isDefault);
    setIsPublic(role.isPublic);
    setOpen(true);
  };

  // Save
  const save = async () => {
    if (!name.trim()) {
      toast.error(localize("اسم الدور مطلوب"));
      return;
    }

    try {
      const payload = editing
        ? {
            name: name.trim(),
            isDefault,
            isPublic,
            concurrencyStamp: editing.concurrencyStamp,
          }
        : {
            name: name.trim(),
            isDefault,
            isPublic,
          };

      if (editing) {
        await RoleService.update(editing.id, payload);
        toast.success(localize("تم تحديث الدور"));
      } else {
        await RoleService.create(payload);
        toast.success(localize("تم إنشاء الدور"));
      }

      setOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : localize("تعذر حفظ الدور"));
    }
  };

  // Delete
  const remove = async (role) => {
    if (role.isStatic) {
      toast.error(localize("لا يمكن حذف دور ثابت"));
      return;
    }

    if (!window.confirm(`${localize("هل تريد حذف الدور")} "${role.name}"؟`)) {
      return;
    }

    try {
      await RoleService.remove(role.id);

      toast.success(localize("تم حذف الدور"));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : localize("تعذر حذف الدور"));
    }
  };

  return (
    <div className="space-y-6" dir={direction}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{localize("إدارة الأدوار")}</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {localize("إدارة أدوار المستخدمين من ABP Identity.")}
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className="h-4 w-4" />
            {localize("تحديث")}
          </Button>

          {can(PERMISSIONS.Roles.Create) && (
            <Button onClick={startCreate}>
              <Plus className="h-4 w-4" />
              {localize("إضافة دور")}
            </Button>
          )}
        </div>
      </div>

      {/* Roles Table */}
      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="grid grid-cols-[1fr_auto_auto] gap-4 bg-secondary/60 px-5 py-3 text-sm font-semibold">
          <span>{localize("اسم الدور")}</span>
          <span>{localize("النوع")}</span>
          <span>{localize("إجراءات")}</span>
        </div>

        {loading ? (
          <p className="p-8 text-center text-muted-foreground">
            {localize("جارٍ تحميل الأدوار...")}
          </p>
        ) : roles.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">{localize("لا توجد أدوار.")}</p>
        ) : (
          roles.map((role) => (
            <div
              key={role.id}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-t px-5 py-4 text-sm"
            >
              {/* Role Name */}
              <div>
                <div className="font-semibold">{role.name}</div>

                {role.isDefault && (
                  <span className="text-xs text-primary">{localize("الدور الافتراضي")}</span>
                )}
              </div>

              {/* Role Type */}
              <span className="text-muted-foreground">
                {localize(role.isStatic ? "ثابت" : role.isPublic ? "عام" : "مخصص")}
              </span>

              {/* Actions */}
              <div className="flex gap-1">
                {can(PERMISSIONS.Roles.Update) && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => startEdit(role)}
                    aria-label={localize("تعديل")}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                )}

                {can(PERMISSIONS.Roles.Delete) && (
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={role.isStatic}
                    onClick={() => void remove(role)}
                    aria-label={localize("حذف")}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir={direction}>
          <DialogHeader>
            <DialogTitle>{localize(editing ? "تعديل الدور" : "إضافة دور جديد")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label>{localize("اسم الدور")}</Label>

              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={localize("مثال: Doctor")}
              />
            </div>

            {/* Default */}
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={isDefault}
                onCheckedChange={(value) => setIsDefault(value === true)}
              />

              {localize("الدور الافتراضي للمستخدمين الجدد")}
            </label>

            {/* Public */}
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={isPublic}
                onCheckedChange={(value) => setIsPublic(value === true)}
              />

              {localize("دور عام")}
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {localize("إلغاء")}
            </Button>

            <Button
              onClick={() => void save()}
              disabled={
                !name.trim() ||
                (editing ? !can(PERMISSIONS.Roles.Update) : !can(PERMISSIONS.Roles.Create))
              }
            >
              {localize("حفظ")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
