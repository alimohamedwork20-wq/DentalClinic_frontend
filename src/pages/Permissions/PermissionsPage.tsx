import { useCallback, useEffect, useMemo, useState } from "react";
import { RefreshCw, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { RoleService } from "@/services/RoleService";
import { PermissionService } from "@/services/PermissionService";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocalization } from "@/context/LocalizationContext";
import { PERMISSIONS, useAuthorization } from "@/services/Authorization";

type Grant = { name: string; displayName?: string; isGranted: boolean; isEditable?: boolean };
type Group = { name: string; displayName?: string; permissions?: Grant[] };

export default function PermissionsPage() {
  const { localize, direction } = useLocalization("Permissions");
  const { can } = useAuthorization();
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [roleName, setRoleName] = useState("");
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadRoles = useCallback(async () => {
    try {
      const result = await RoleService.getAll();
      const list = Array.isArray(result) ? result : result?.items || [];
      setRoles(list);
      if (list.length && !roleName) setRoleName(list[0].name);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Permissions:Texts:UnableToLoadRoles"); }
  }, [roleName]);

  const loadPermissions = useCallback(async () => {
    if (!roleName) { setGroups([]); return; }
    setLoading(true);
    try {
      const result = await PermissionService.getList("R", roleName);
      setGroups(result?.groups || []);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Permissions:Texts:UnableToLoadPermissions"); }
    finally { setLoading(false); }
  }, [roleName]);

  useEffect(() => { void loadRoles(); }, [loadRoles]);
  useEffect(() => { void loadPermissions(); }, [loadPermissions]);

  const permissions = useMemo(() => groups.flatMap(group => group.permissions || []), [groups]);
  const changeGrant = (name: string, checked: boolean) => setGroups(current => current.map(group => ({
    ...group,
    permissions: (group.permissions || []).map(permission => permission.name === name ? { ...permission, isGranted: checked } : permission),
  })));
  const save = async () => {
    setSaving(true);
    try {
      await PermissionService.update("R", roleName, permissions.map(permission => ({ name: permission.name, isGranted: permission.isGranted })));
      toast.success("Permissions:Texts:RolePermissionsHaveBeenSaved");
      await loadPermissions();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Permissions:Texts:UnableToSaveThePermissions"); }
    finally { setSaving(false); }
  };

  return <div className="space-y-6" dir={direction}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold">{localize("Permissions:Texts:PermissionManagement")}</h1><p className="mt-1 text-sm text-muted-foreground">{localize("Permissions:Texts:SelectARoleAndSpecifyThePermissionsGrantedToIt")}</p></div>
      <div className="flex gap-2"><Button variant="outline" onClick={() => void loadPermissions()} disabled={!roleName || loading}><RefreshCw className="h-4 w-4" /> {localize("Permissions:Texts:Update")}</Button><Button onClick={() => void save()} disabled={!roleName || loading || saving || !can(PERMISSIONS.Permissions.Manage)}><Save className="h-4 w-4" /> {localize(saving ? "Permissions:Texts:Saving" : "Permissions:Texts:SavePermissions")}</Button></div>
    </div>
    <div className="max-w-sm space-y-2"><label className="text-sm font-medium">{localize("Permissions:Texts:Role")}</label><Select value={roleName} onValueChange={setRoleName}><SelectTrigger><SelectValue placeholder={localize("Permissions:Texts:SelectARole")} /></SelectTrigger><SelectContent>{roles.map(role => <SelectItem key={role.id} value={role.name}>{role.name}</SelectItem>)}</SelectContent></Select></div>
    {loading ? <p className="py-10 text-center text-muted-foreground">{localize("Permissions:Texts:LoadingPermissions")}</p> : !roleName ? <p className="rounded-xl border p-8 text-center text-muted-foreground">{localize("Permissions:Texts:NoRolesAvailable")}</p> : groups.length === 0 ? <p className="rounded-xl border p-8 text-center text-muted-foreground">{localize("Permissions:Texts:TheServerDidNotReturnPermissionGroupsForThisRole")}</p> :
      <div className="space-y-4">{groups.map(group => <section key={group.name} className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex items-center gap-2 bg-secondary/60 px-5 py-3 font-semibold"><ShieldCheck className="h-4 w-4 text-primary" />{group.displayName || group.name}</div>
        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">{(group.permissions || []).map(permission => <label key={permission.name} className="flex items-start gap-2 text-sm">
          <Checkbox checked={permission.isGranted} disabled={permission.isEditable === false || !can(PERMISSIONS.Permissions.Manage)} onCheckedChange={value => changeGrant(permission.name, value === true)} />
          <span>{permission.displayName || permission.name}</span>
        </label>)}</div>
      </section>)}</div>}
  </div>;
}
