import { apiRequest } from "./http";

export const PermissionService = {
  getList: (providerName, providerKey) => apiRequest("/api/permission-management/permissions", { query: { providerName, providerKey } }),
  getByGroup: (groupName, providerName, providerKey) => apiRequest("/api/permission-management/permissions/by-group", { query: { groupName, providerName, providerKey } }),
  update: (providerName, providerKey, permissions) => apiRequest("/api/permission-management/permissions", { method: "PUT", query: { providerName, providerKey }, body: { permissions } }),
  getResourceProviderKeyLookupServices: (resourceName) => apiRequest("/api/permission-management/permissions/resource-provider-key-lookup-services", { query: { resourceName } }),
  searchResourceProviderKeys: (resourceName, serviceName, filter, page = 1) => apiRequest("/api/permission-management/permissions/search-resource-provider-keys", { query: { resourceName, serviceName, filter, page } }),
  getResourceDefinitions: (resourceName) => apiRequest("/api/permission-management/permissions/resource-definitions", { query: { resourceName } }),
  getResource: (resourceName, resourceKey) => apiRequest("/api/permission-management/permissions/resource", { query: { resourceName, resourceKey } }),
  updateResource: (resourceName, resourceKey, providerName, providerKey, permissions) => apiRequest("/api/permission-management/permissions/resource", { method: "PUT", query: { resourceName, resourceKey }, body: { providerName, providerKey, permissions } }),
  deleteResource: (resourceName, resourceKey, providerName, providerKey) => apiRequest("/api/permission-management/permissions/resource", { method: "DELETE", query: { resourceName, resourceKey, providerName, providerKey } }),
  getResourceByProvider: (resourceName, resourceKey, providerName, providerKey) => apiRequest("/api/permission-management/permissions/resource/by-provider", { query: { resourceName, resourceKey, providerName, providerKey } }),
};
