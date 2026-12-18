import { apiRequest, getPagedItems } from "./http";
export const SpecialtyService = {
  async getList(input = {}) {
    const result = await apiRequest("/api/app/specialty", { query: {
      Sorting: input.sorting, SkipCount: input.skipCount ?? 0,
      MaxResultCount: input.maxResultCount ?? 100,
    }});
    return getPagedItems(result);
  },
  getById: id => apiRequest(`/api/app/specialty/${encodeURIComponent(id)}`),
  create: payload => apiRequest("/api/app/specialty", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/app/specialty/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: id => apiRequest(`/api/app/specialty/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
