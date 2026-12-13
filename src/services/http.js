const API_BASE_URL = "https://localhost:44371";

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function getAntiForgeryToken() {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

export async function apiRequest(path, options = {}) {
  const { query, body, headers = {}, ...init } = options;
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "")
        url.searchParams.set(key, String(value));
    });
  }

  const requestHeaders = {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    ...headers,
  };
  if (body !== undefined) requestHeaders["Content-Type"] = "application/json";
  const antiForgery = getAntiForgeryToken();
  if (antiForgery && !["GET", "HEAD", "OPTIONS"].includes((init.method || "GET").toUpperCase())) {
    requestHeaders.RequestVerificationToken = antiForgery;
  }

  const response = await fetch(url, {
    ...init,
    headers: requestHeaders,
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const raw = response.status === 204 ? "" : await response.text();
  let data = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }
  if (!response.ok) {
    const message =
      data?.error?.message ||
      data?.error?.details ||
      data?.message ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }
  return data;
}

export function getPagedItems(result) {
  return { items: result?.items || [], totalCount: result?.totalCount ?? 0 };
}
