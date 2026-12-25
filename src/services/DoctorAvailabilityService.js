import { apiRequest, getPagedItems } from "./http";

const BASE = "/api/app/doctor-availability";

// .NET sends TimeSpan as "hh:mm:ss"; <input type="time"> reads and writes "hh:mm".
export const toTimeInput = (value) => {
  const match = String(value ?? "").match(/^(\d{1,2}):(\d{2})/);

  return match ? `${match[1].padStart(2, "0")}:${match[2]}` : "";
};

export const toTimeSpan = (value) => {
  const match = String(value ?? "").match(/^(\d{1,2}):(\d{2})$/);

  return match ? `${match[1].padStart(2, "0")}:${match[2]}:00` : null;
};

// The backend returns the day as a number (or as a name if enums are serialized
// as strings), so both shapes are accepted here.
export const toDayNumber = (value) => {
  if (typeof value === "number") return Number.isInteger(value) ? value : null;

  const text = String(value ?? "").trim();
  if (/^\d+$/.test(text)) return Number(text);

  const names = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const index = names.findIndex((name) => name.toLowerCase() === text.toLowerCase());

  return index >= 0 ? index : null;
};

export const DoctorAvailabilityService = {
  async getList(input = {}) {
    const result = await apiRequest(BASE, {
      query: {
        DoctorId: input.doctorId,
        Day: input.day,
        Sorting: input.sorting ?? "Day",
        SkipCount: input.skipCount ?? 0,
        MaxResultCount: input.maxResultCount ?? 100,
      },
    });

    return getPagedItems(result);
  },
  // GetListInputDto.Day is not nullable on the backend yet, so the list endpoint
  // filters by one day even when Day is left out. Asking for the seven days keeps
  // the editor correct until Day becomes nullable; then this collapses to one call.
  async getWeek(doctorId) {
    const results = await Promise.all(
      Array.from({ length: 7 }, (_, day) =>
        DoctorAvailabilityService.getList({ doctorId, day, maxResultCount: 1 }),
      ),
    );

    return results.flatMap((result) => result.items);
  },
  getById: (id) => apiRequest(`${BASE}/${encodeURIComponent(id)}`),
  create: (payload) => apiRequest(BASE, { method: "POST", body: payload }),
  update: (id, payload) =>
    apiRequest(`${BASE}/${encodeURIComponent(id)}`, { method: "PUT", body: payload }),
  remove: (id) => apiRequest(`${BASE}/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export default DoctorAvailabilityService;
