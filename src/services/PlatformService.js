import { apiRequest, getPagedItems } from "./http";

// Endpoints exposed by the current DentalClinic swagger.json.
export const AbpService = {
  getApiDefinition: (includeTypes = false, includeDescriptions = true) =>
    apiRequest("/api/abp/api-definition", { query: { IncludeTypes: includeTypes, IncludeDescriptions: includeDescriptions } }),
  getApplicationConfiguration: (includeLocalizationResources = true) =>
    apiRequest("/api/abp/application-configuration", { query: { IncludeLocalizationResources: includeLocalizationResources } }),
  getLocalization: (cultureName, onlyDynamics = false) =>
    apiRequest("/api/abp/application-localization", { query: { CultureName: cultureName, OnlyDynamics: onlyDynamics } }),
  findTenantByName: (name) => apiRequest(`/api/abp/multi-tenancy/tenants/by-name/${encodeURIComponent(name)}`),
  findTenantById: (id) => apiRequest(`/api/abp/multi-tenancy/tenants/by-id/${encodeURIComponent(id)}`),
  refreshDynamicClaims: () => apiRequest("/api/account/dynamic-claims/refresh", { method: "POST" }),
};

export const FeatureService = {
  get: (providerName, providerKey) => apiRequest("/api/feature-management/features", { query: { providerName, providerKey } }),
  update: (providerName, providerKey, features) => apiRequest("/api/feature-management/features", { method: "PUT", query: { providerName, providerKey }, body: { features } }),
  delete: (providerName, providerKey) => apiRequest("/api/feature-management/features", { method: "DELETE", query: { providerName, providerKey } }),
};

export const EmailSettingsService = {
  get: () => apiRequest("/api/setting-management/emailing"),
  update: (payload) => apiRequest("/api/setting-management/emailing", { method: "POST", body: payload }),
  sendTest: (payload) => apiRequest("/api/setting-management/emailing/send-test-email", { method: "POST", body: payload }),
};

export const TimeZoneService = {
  get: () => apiRequest("/api/setting-management/timezone"),
  update: (timezone) => apiRequest("/api/setting-management/timezone", { method: "POST", query: { timezone } }),
  getAvailable: () => apiRequest("/api/setting-management/timezone/timezones"),
};

export const TenantService = {
  async getList(input = {}) {
    return getPagedItems(await apiRequest("/api/multi-tenancy/tenants", { query: {
      Filter: input.filter, Sorting: input.sorting, SkipCount: input.skipCount ?? 0, MaxResultCount: input.maxResultCount ?? 20,
    }}));
  },
  getById: (id) => apiRequest(`/api/multi-tenancy/tenants/${encodeURIComponent(id)}`),
  create: (payload) => apiRequest("/api/multi-tenancy/tenants", { method: "POST", body: payload }),
  update: (id, payload) => apiRequest(`/api/multi-tenancy/tenants/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`/api/multi-tenancy/tenants/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getDefaultConnectionString: (id) => apiRequest(`/api/multi-tenancy/tenants/${encodeURIComponent(id)}/default-connection-string`),
  setDefaultConnectionString: (id, connectionString) => apiRequest(`/api/multi-tenancy/tenants/${encodeURIComponent(id)}/default-connection-string`, { method: "PUT", body: connectionString }),
  deleteDefaultConnectionString: (id) => apiRequest(`/api/multi-tenancy/tenants/${encodeURIComponent(id)}/default-connection-string`, { method: "DELETE" }),
};
