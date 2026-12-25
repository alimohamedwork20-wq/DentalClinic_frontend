// Slot helpers for the patient booking form.
//
// The weekly availability and the booked slots below are MOCK DATA for now:
// DentalClinic_backend has no Appointment entity yet, so nothing here calls the
// API. When it lands, replace `weeklyWindowFor` with
// DoctorAvailabilityService.getWeek(doctorId) and `isMockBooked` with a query on
// the day's appointments; the slot builder stays the same.

export const SLOT_STEP_MINUTES = 30;

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Sunday = 0 ... Saturday = 6, the same order as the backend enum and the
// doctor portal working-hours card.
export const weekdayOf = (dateString) => {
  if (!dateString) return null;

  const date = new Date(`${dateString}T00:00:00`);

  return Number.isNaN(date.getTime()) ? null : date.getDay();
};

export const dayName = (weekday) => DAY_NAMES[weekday] ?? "";

export const formatDateLabel = (dateString) => {
  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

const toMinutes = (value) => {
  const match = String(value ?? "").match(/^(\d{1,2}):(\d{2})/);

  if (!match) return null;

  return Number(match[1]) * 60 + Number(match[2]);
};

const toTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// "09:00" -> "9:00 ص", "14:30" -> "2:30 م". The label is display only; the value
// stays 24h so it matches what the backend expects.
export const formatSlotLabel = (time) => {
  const minutes = toMinutes(time);

  if (minutes === null) return "";

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const suffix = hours < 12 ? "ص" : "م";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;

  return `${hour12}:${String(rest).padStart(2, "0")} ${suffix}`;
};

// 09:00 -> 17:00 in 30-minute steps gives 09:00 ... 16:30 (the end time is when
// the doctor stops, not an appointment start).
export const buildSlots = (window, stepMinutes = SLOT_STEP_MINUTES) => {
  const from = toMinutes(window?.from);
  const to = toMinutes(window?.to);

  if (from === null || to === null || stepMinutes <= 0) return [];

  const slots = [];

  for (let minutes = from; minutes + stepMinutes <= to; minutes += stepMinutes) {
    slots.push(toTime(minutes));
  }

  return slots;
};

// --- mock data -------------------------------------------------------------

// One weekly template per doctor, picked from the doctor id so different
// doctors don't all look the same. Keys are the weekday numbers above.
const WEEK_TEMPLATES = [
  {
    0: { from: "09:00", to: "17:00" },
    1: { from: "09:00", to: "17:00" },
    2: { from: "09:00", to: "17:00" },
    3: { from: "09:00", to: "17:00" },
    4: { from: "09:00", to: "14:00" },
    5: null,
    6: { from: "10:00", to: "14:00" },
  },
  {
    0: { from: "12:00", to: "20:00" },
    1: { from: "12:00", to: "20:00" },
    2: null,
    3: { from: "12:00", to: "20:00" },
    4: { from: "12:00", to: "20:00" },
    5: { from: "14:00", to: "20:00" },
    6: null,
  },
  {
    0: { from: "08:30", to: "13:30" },
    1: null,
    2: { from: "08:30", to: "13:30" },
    3: { from: "08:30", to: "13:30" },
    4: null,
    5: { from: "08:30", to: "13:30" },
    6: { from: "08:30", to: "13:30" },
  },
];

const hash = (text) => {
  let value = 0;

  for (let index = 0; index < text.length; index += 1) {
    value = (value * 31 + text.charCodeAt(index)) % 100000;
  }

  return value;
};

export const weeklyWindowFor = (doctorId) => {
  if (!doctorId) return {};

  return WEEK_TEMPLATES[hash(String(doctorId)) % WEEK_TEMPLATES.length];
};

const todayString = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

// Booked slots for the coming week, so the greyed-out state is visible right
// away. Key = days from today.
const BOOKED_THIS_WEEK = {
  0: ["10:00", "11:30"],
  1: ["09:30", "15:00"],
  2: [],
  3: ["15:00", "15:30"],
  4: ["10:00", "16:30"],
  5: ["15:00"],
  6: ["11:00"],
};

const dayOffsetFromToday = (dateString) => {
  const today = new Date(`${todayString()}T00:00:00`);
  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return null;

  return Math.round((date - today) / 86400000);
};

const isMockBooked = (doctorId, dateString, time) => {
  const offset = dayOffsetFromToday(dateString);

  if (offset !== null && offset >= 0 && offset <= 6) {
    return (BOOKED_THIS_WEEK[offset] ?? []).includes(time);
  }

  // Further out: a stable sprinkle so a day keeps the same booked slots every
  // time the user comes back to it.
  return hash(`${doctorId}|${dateString}|${time}`) % 7 === 0;
};

// Everything the picker needs for one doctor on one date.
export const getDaySchedule = (doctorId, dateString) => {
  const weekday = weekdayOf(dateString);
  const window = weekday === null ? null : (weeklyWindowFor(doctorId)[weekday] ?? null);
  const slots = buildSlots(window).map((time) => ({
    time,
    label: formatSlotLabel(time),
    booked: isMockBooked(doctorId, dateString, time),
  }));

  return {
    weekday,
    window,
    slots,
    freeCount: slots.filter((slot) => !slot.booked).length,
  };
};
