import { apiRequest, getPagedItems } from "./http";

export const RoleService = {
  async getList(input = {}) {
    const result = await apiRequest("/api/identity/roles", { query: {
      Filter: input.filter, Sorting: input.sorting, SkipCount: input.skipCount ?? 0,
      MaxResultCount: input.maxResultCount ?? 50,
    }});
    return getPagedItems(result);
  },
  getAll: () => apiRequest("/api/identity/roles/all"),
  getById: (id) => apiRequest(`/api/identity/roles/${encodeURIComponent(id)}`),
  create: (payload) => apiRequest("/api/identity/roles", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/identity/roles/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/api/identity/roles/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
