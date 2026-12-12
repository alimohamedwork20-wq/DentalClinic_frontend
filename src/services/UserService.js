import { apiRequest, getPagedItems } from "./http";

export const UserService = {
  async getList(input = {}) {
    const result = await apiRequest("/api/identity/users", { query: {
      Filter: input.filter, Sorting: input.sorting, SkipCount: input.skipCount ?? 0,
      MaxResultCount: input.maxResultCount ?? 50,
    }});
    return getPagedItems(result);
  },
  getById: (id) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}`),
  create: (payload) => apiRequest("/api/identity/users", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getRoles: (id) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}/roles`),
  updateRoles: (id, roleNames) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}/roles`, { method: "PUT", body: { roleNames } }),
  getAssignableRoles: () => apiRequest("/api/identity/users/assignable-roles"),
};
