import { apiRequest, getPagedItems } from "./http";

export const PatientService = {
  async getList(input = {}) {
    const result = await apiRequest("/api/app/patients", { query: {
      Filter: input.filter, Gender: input.gender, Sorting: input.sorting,
      SkipCount: input.skipCount ?? 0, MaxResultCount: input.maxResultCount ?? 20,
    }});
    return getPagedItems(result);
  },
  getById: (id) => apiRequest(`/api/app/patients/${encodeURIComponent(id)}`),
  create: (payload) => apiRequest("/api/app/patients", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/app/patients/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/api/app/patients/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
