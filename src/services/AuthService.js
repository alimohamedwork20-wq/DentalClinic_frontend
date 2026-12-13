import { apiRequest } from "./http";

export const AuthService = {
  getApplicationConfiguration: () => apiRequest("/api/abp/application-configuration"),
  login: (userNameOrEmailAddress, password, rememberMe = true) =>
    apiRequest("/api/account/login", {
      method: "POST",
      body: { userNameOrEmailAddress, password, rememberMe },
    }),
  logout: () => apiRequest("/api/account/logout"),
  register: (payload) => apiRequest("/api/account/register", { method: "POST", body: payload }),
  getMyProfile: () => apiRequest("/api/account/my-profile"),
  updateMyProfile: (payload) =>
    apiRequest("/api/account/my-profile", { method: "PUT", body: payload }),
  changePassword: (payload) =>
    apiRequest("/api/account/my-profile/change-password", {
      method: "POST",
      body: payload,
    }),
  sendPasswordResetCode: (payload) =>
    apiRequest("/api/account/send-password-reset-code", { method: "POST", body: payload }),
  verifyPasswordResetToken: (payload) =>
    apiRequest("/api/account/verify-password-reset-token", { method: "POST", body: payload }),
  resetPassword: (payload) =>
    apiRequest("/api/account/reset-password", { method: "POST", body: payload }),
};
