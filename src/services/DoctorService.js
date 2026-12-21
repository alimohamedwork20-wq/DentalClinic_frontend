import { apiRequest, getPagedItems } from "./http";
export const DoctorService = {
  async getList(input = {}) {
    const result = await apiRequest("/api/app/doctor", { query: {
      Filter: input.filter, SpecialtyId: input.specialtyId, Gender: input.gender,
      Sorting: input.sorting, SkipCount: input.skipCount ?? 0,
      MaxResultCount: input.maxResultCount ?? 10,
    }});
    return getPagedItems(result);
  },
  getById: id => apiRequest(`/api/app/doctor/${encodeURIComponent(id)}`),
  create: payload => apiRequest("/api/app/doctor", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/app/doctor/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: id => apiRequest(`/api/app/doctor/${encodeURIComponent(id)}`, { method: "DELETE" }),
  generateResetToken: userId => apiRequest(`/api/app/doctor/generate-reset-token/${encodeURIComponent(userId)}`, { method: "POST" }),
};