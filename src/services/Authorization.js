import { createContext, useContext } from "react";

// Policy names must match the backend ABP permission definitions.
export const PERMISSIONS = Object.freeze({
  Patients: { View: "DentalClinic.Patients.ListPatients", Get: "DentalClinic.Patients.GetPatient", Create: "DentalClinic.Patients.CreateUpdatePatient", Update: "DentalClinic.Patients.CreateUpdatePatient", Delete: "DentalClinic.Patients.DeletePatient" },
  Doctors: { View: "DentalClinic.Doctors.ListDoctors", Get: "DentalClinic.Doctors.GetDoctor", Create: "DentalClinic.Doctors.CreateUpdateDoctor", Update: "DentalClinic.Doctors.CreateUpdateDoctor", Delete: "DentalClinic.Doctors.DeleteDoctor" },
  Specialties: { View: "DentalClinic.Specialties.ListSpecialties", Get: "DentalClinic.Specialties.GetSpecialty", Create: "DentalClinic.Specialties.CreateUpdateSpecialty", Update: "DentalClinic.Specialties.CreateUpdateSpecialty", Delete: "DentalClinic.Specialties.DeleteSpecialty" },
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

export function PermissionGate({ permission, requiredPolicy = permission, children, fallback = null }) {
  const { isGranted } = usePermissions();
  return isGranted(requiredPolicy) ? children : fallback;
}