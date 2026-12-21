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
  const { localize, direction } = useLocalization("Roles");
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
      toast.error(error instanceof Error ? error.message : localize("Roles:Texts:UnableToLoadRoles"));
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
      toast.error(localize("Roles:Texts:RoleNameIsRequired"));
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
        toast.success(localize("Roles:Texts:TheRoleHasBeenUpdated"));
      } else {
        await RoleService.create(payload);
        toast.success(localize("Roles:Texts:TheRoleHasBeenCreated"));
      }

      setOpen(false);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : localize("Roles:Texts:UnableToSaveTheRole"));
    }
  };

  // Delete
  const remove = async (role) => {
    if (role.isStatic) {
      toast.error(localize("Roles:Texts:AFixedRoleCannotBeDeleted"));
      return;
    }

    if (!window.confirm(`${localize("Roles:Texts:DoYouWantToDeleteTheRole")} "${role.name}"?`)) {
      return;
    }

    try {
      await RoleService.remove(role.id);

      toast.success(localize("Roles:Texts:TheRoleHasBeenDeleted"));
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : localize("Roles:Texts:UnableToDeleteTheRole"));
    }
  };

  return (
    <div className="space-y-6" dir={direction}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{localize("Roles:Texts:RoleManagement")}</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {localize("Roles:Texts:ManageUserRolesFromABPIdentity")}
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className="h-4 w-4" />
            {localize("Roles:Texts:Update")}
          </Button>

          {can(PERMISSIONS.Roles.Create) && (
            <Button onClick={startCreate}>
              <Plus className="h-4 w-4" />
              {localize("Roles:Texts:AddRole")}
            </Button>
          )}
        </div>
      </div>

      {/* Roles Table */}
      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="grid grid-cols-[1fr_auto_auto] gap-4 bg-secondary/60 px-5 py-3 text-sm font-semibold">
          <span>{localize("Roles:Texts:RoleName")}</span>
          <span>{localize("Roles:Texts:Type")}</span>
          <span>{localize("Roles:Texts:Procedures")}</span>
        </div>

        {loading ? (
          <p className="p-8 text-center text-muted-foreground">
            {localize("Roles:Texts:LoadingRoles")}
          </p>
        ) : roles.length === 0 ? (
          <p className="p-8 text-center text-muted-foreground">{localize("Roles:Texts:NoRoles")}</p>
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
                  <span className="text-xs text-primary">{localize("Roles:Texts:DefaultRole")}</span>
                )}
              </div>

              {/* Role Type */}
              <span className="text-muted-foreground">
                {localize(role.isStatic ? "Roles:Texts:Fixed" : role.isPublic ? "Roles:Texts:General" : "Roles:Texts:Custom")}
              </span>

              {/* Actions */}
              <div className="flex gap-1">
                {can(PERMISSIONS.Roles.Update) && (
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => startEdit(role)}
                    aria-label={localize("Roles:Texts:Edit")}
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
                    aria-label={localize("Roles:Texts:Delete")}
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
            <DialogTitle>{localize(editing ? "Roles:Texts:EditRole" : "Roles:Texts:AddNewRole")}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label>{localize("Roles:Texts:RoleName")}</Label>

              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={localize("Roles:Texts:ExampleDoctor")}
              />
            </div>

            {/* Default */}
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={isDefault}
                onCheckedChange={(value) => setIsDefault(value === true)}
              />

              {localize("Roles:Texts:DefaultRoleForNewUsers")}
            </label>

            {/* Public */}
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={isPublic}
                onCheckedChange={(value) => setIsPublic(value === true)}
              />

              {localize("Roles:Texts:GeneralRole")}
            </label>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {localize("Roles:Texts:Cancel")}
            </Button>

            <Button
              onClick={() => void save()}
              disabled={
                !name.trim() ||
                (editing ? !can(PERMISSIONS.Roles.Update) : !can(PERMISSIONS.Roles.Create))
              }
            >
              {localize("Roles:Texts:Save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
