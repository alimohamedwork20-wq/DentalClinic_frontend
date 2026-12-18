import { createContext, useContext } from "react";

// These names match the ABP permission constants in the backend.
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
  Appointments: { View: "", Create: "", Update: "", Delete: "", Approve: "", Reject: "" },
  Visits: { View: "", Create: "", Update: "", Delete: "" },
  Services: { View: "", Create: "", Update: "", Delete: "" },
  Roles: { View: "", Create: "", Update: "", Delete: "" },
  Permissions: { View: "", Manage: "" },
  Users: { View: "", Create: "", Update: "", Delete: "" },
  Tenants: { View: "", Create: "", Update: "", Delete: "" },
});

export function hasPermission(grantedPolicies, permissionName) {
  if (!permissionName) return true;
  return Boolean(grantedPolicies?.[permissionName]);
}

const AuthorizationContext = createContext({ grantedPolicies: {} });
export const AuthorizationProvider = AuthorizationContext.Provider;

export function useAuthorization() {
  const { grantedPolicies } = useContext(AuthorizationContext);
  return {
    can: (permissionName) => hasPermission(grantedPolicies, permissionName),
    canAny: (names = []) => names.some((name) => hasPermission(grantedPolicies, name)),
  };
}

export function PermissionGate({ permission, children, fallback = null }) {
  const { can } = useAuthorization();
  return can(permission) ? children : fallback;
}
