import { apiRequest, getPagedItems } from "./http";
export const PatientService = {
  async getList(input = {}) {
    const result = await apiRequest("/api/app/patients", { query: {
      Filter: input.filter, Gender: input.gender, Sorting: input.sorting,
      SkipCount: input.skipCount ?? 0, MaxResultCount: input.maxResultCount ?? 10,
    }});
    return getPagedItems(result);
  },
  getById: id => apiRequest(`/api/app/patients/${encodeURIComponent(id)}`),
  registerFromPin: (pinCodeInput, PatientPhone) =>
    apiRequest("/api/app/pin/register-from-pin", {
      method: "POST",
      query: { pinCodeInput, PatientPhone },
    }),
  alreadyHavePatient: (patientId, verificationCode, payload) =>
    apiRequest(`/api/app/patients/already-have-patient/${encodeURIComponent(patientId)}`, {
      method: "POST",
      query: { verificationCode },
      body: payload,
    }),
  create: payload => apiRequest("/api/app/patients", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/app/patients/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: id => apiRequest(`/api/app/patients/${encodeURIComponent(id)}`, { method: "DELETE" }),
};