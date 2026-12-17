import { apiRequest, getPagedItems } from "./http";

export const UserService = {
  async getList(input = {}) {
    return getPagedItems(await apiRequest("/api/identity/users", { query: {
      Filter: input.filter, Sorting: input.sorting, SkipCount: input.skipCount ?? 0,
      MaxResultCount: input.maxResultCount ?? 50, ExtraProperties: input.extraProperties,
    }}));
  },
  getById: (id) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}`),
  getByIdAlias: (id) => apiRequest(`/api/identity/users/by-id/${encodeURIComponent(id)}`),
  getByUsername: (userName) => apiRequest(`/api/identity/users/by-username/${encodeURIComponent(userName)}`),
  getByEmail: (email) => apiRequest(`/api/identity/users/by-email/${encodeURIComponent(email)}`),
  lookup: (id) => apiRequest(`/api/identity/users/lookup/${encodeURIComponent(id)}`),
  lookupByUsername: (userName) => apiRequest(`/api/identity/users/lookup/by-username/${encodeURIComponent(userName)}`),
  searchLookup: (input = {}) => apiRequest("/api/identity/users/lookup/search", { query: {
    Filter: input.filter, Sorting: input.sorting, SkipCount: input.skipCount ?? 0,
    MaxResultCount: input.maxResultCount ?? 20, ExtraProperties: input.extraProperties,
  }}),
  countLookup: (filter) => apiRequest("/api/identity/users/lookup/count", { query: { Filter: filter } }),
  create: (payload) => apiRequest("/api/identity/users", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getRoles: (id) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}/roles`),
  updateRoles: (id, roleNames) => apiRequest(`/api/identity/users/${encodeURIComponent(id)}/roles`, { method: "PUT", body: { roleNames } }),
  getAssignableRoles: () => apiRequest("/api/identity/users/assignable-roles"),
};
