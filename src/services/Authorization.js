import { createContext, useContext } from "react";

// Policy names must match the backend ABP permission definitions.
export const PERMISSIONS = Object.freeze({
  Patients: {
    View: "DentalClinic.Patients.List",
    Get: "DentalClinic.Patients.Get",
    Create: "DentalClinic.Patients.CreateUpdate",
    Update: "DentalClinic.Patients.CreateUpdate",
    Delete: "DentalClinic.Patients.Delete",
  },

  Doctors: {
    View: "DentalClinic.Doctors.List",
    Get: "DentalClinic.Doctors.Get",
    Create: "DentalClinic.Doctors.CreateUpdate",
    Update: "DentalClinic.Doctors.CreateUpdate",
    Delete: "DentalClinic.Doctors.Delete",
  },

  Specialties: {
    View: "DentalClinic.Specialties.List",
    Get: "DentalClinic.Specialties.Get",
    Create: "DentalClinic.Specialties.CreateUpdate",
    Update: "DentalClinic.Specialties.CreateUpdate",
    Delete: "DentalClinic.Specialties.Delete",
  },
  Permissions: {
    View: "AbpIdentity.Roles.ManagePermissions",
    Manage: "AbpIdentity.Roles.ManagePermissions",
  },
  Roles: {
    View: "AbpIdentity.Roles",
    Create: "AbpIdentity.Roles.Create",
    Update: "AbpIdentity.Roles.Update",
    Delete: "AbpIdentity.Roles.Delete",
  },
});

export function hasPermission(grantedPolicies, permissionName) {
  if (typeof permissionName !== "string" || !permissionName.trim()) return false;
  return grantedPolicies?.[permissionName] === true;
}

const AuthorizationContext = createContext({ grantedPolicies: {} });
export const AuthorizationProvider = AuthorizationContext.Provider;

export function usePermissions() {
  const { grantedPolicies } = useContext(AuthorizationContext);
  const isGranted = (name) => hasPermission(grantedPolicies, name);
  const isAnyGranted = (names = []) => names.some(isGranted);
  const isAllGranted = (names = []) => names.length > 0 && names.every(isGranted);
  return { isGranted, isAnyGranted, isAllGranted, can: isGranted, canAny: isAnyGranted };
}

export const useAuthorization = usePermissions;

export function PermissionGate({
  permission,
  requiredPolicy = permission,
  children,
  fallback = null,
}) {
  const { isGranted } = usePermissions();
  return isGranted(requiredPolicy) ? children : fallback;
}
