import { createContext, useContext } from "react";

// Replace each empty value with the exact permission name registered in your ABP backend.
export const PERMISSIONS = Object.freeze({
  Patients: { View: "", Create: "", Update: "", Delete: "" },
  Doctors: { View: "", Create: "", Update: "", Delete: "" },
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
