import { createContext, useContext } from "react";

// These names match the ABP permission constants in the backend.
export const PERMISSIONS = Object.freeze({
  Patients: {
    View: "DentalClinic.Patients.ListPatients",
    Get: "DentalClinic.Patients.GetPatient",
    Create: "DentalClinic.Patients.CreateUpdatePatient",
    Update: "DentalClinic.Patients.CreateUpdatePatient",
    Delete: "DentalClinic.Patients.DeletePatient",
  },
  Doctors: {
    View: "DentalClinic.Doctors.ListDoctors",
    Get: "DentalClinic.Doctors.GetDoctor",
    Create: "DentalClinic.Doctors.CreateUpdateDoctor",
    Update: "DentalClinic.Doctors.CreateUpdateDoctor",
    Delete: "DentalClinic.Doctors.DeleteDoctor",
  },
  Specialties: {
    View: "DentalClinic.Specialties.ListSpecialties",
    Get: "DentalClinic.Specialties.GetSpecialty",
    Create: "DentalClinic.Specialties.CreateUpdateSpecialty",
    Update: "DentalClinic.Specialties.CreateUpdateSpecialty",
    Delete: "DentalClinic.Specialties.DeleteSpecialty",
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
