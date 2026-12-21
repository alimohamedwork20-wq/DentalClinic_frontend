// Mock data layer. Every page talks to `db` only — swap these functions for real API calls later.
import { useSyncExternalStore } from "react";

export type Patient = { id: string; full_name: string; phone: string; email?: string; gender?: string; birth_date?: string; address?: string; medical_notes?: string; avatar_url?: string; created_at: string };
export type Doctor = { id: string; name: string; specialty?: string; phone?: string; email?: string; bio?: string; avatar_url?: string; active: boolean; created_at: string };
export type Service = { id: string; name: string; description?: string; price: number; duration_minutes: number; active: boolean; created_at: string };
export type Appointment = { id: string; patient_id: string; doctor_id?: string; service_id?: string; appointment_date: string; appointment_time: string; status: "pending" | "confirmed" | "completed" | "cancelled"; notes?: string; created_at: string };
export type Visit = { id: string; patient_id: string; doctor_id?: string; service_id?: string; visit_date: string; diagnosis?: string; treatment?: string; notes?: string; cost: number; created_at: string };

type DB = {
  patients: Patient[]; doctors: Doctor[]; services: Service[]; appointments: Appointment[];
  visits: Visit[];
};
export type Table = keyof DB;

const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };
const now = new Date().toISOString();

const seed = (): DB => ({
  doctors: [
    { id: "d1", name: "د. أحمد السالم", specialty: "طب أسنان عام", phone: "0500000001", active: true, created_at: now },
    { id: "d2", name: "د. سارة العتيبي", specialty: "تقويم الأسنان", phone: "0500000002", active: true, created_at: now },
  ],
  services: [
    { id: "s1", name: "كشف وفحص", description: "فحص شامل للفم والأسنان", price: 100, duration_minutes: 20, active: true, created_at: now },
    { id: "s2", name: "تنظيف الأسنان", description: "إزالة الجير والتلميع", price: 200, duration_minutes: 30, active: true, created_at: now },
    { id: "s3", name: "حشو تجميلي", description: "حشوة بلون السن", price: 250, duration_minutes: 40, active: true, created_at: now },
    { id: "s4", name: "علاج عصب", description: "علاج قناة الجذر", price: 800, duration_minutes: 60, active: true, created_at: now },
    { id: "s5", name: "خلع سن", description: "خلع بسيط", price: 150, duration_minutes: 30, active: true, created_at: now },
    { id: "s6", name: "تبييض الأسنان", description: "جلسة تبييض بالليزر", price: 1200, duration_minutes: 60, active: true, created_at: now },
  ],
  patients: [
    { id: "p1", full_name: "محمد عبدالله", phone: "0551112233", email: "m@example.com", gender: "ذكر", birth_date: "1990-04-12", address: "الرياض", medical_notes: "حساسية من البنسلين", created_at: now },
    { id: "p2", full_name: "نورة الشمري", phone: "0552223344", gender: "أنثى", birth_date: "1995-09-01", address: "جدة", created_at: now },
    { id: "p3", full_name: "خالد القحطاني", phone: "0553334455", gender: "ذكر", birth_date: "1984-01-20", medical_notes: "مريض سكري", created_at: now },
    { id: "p4", full_name: "ريم الدوسري", phone: "0554445566", gender: "أنثى", birth_date: "2001-06-15", created_at: now },
  ],
  appointments: [
    { id: "a1", patient_id: "p1", doctor_id: "d1", service_id: "s2", appointment_date: day(0), appointment_time: "10:00", status: "confirmed", created_at: now },
    { id: "a2", patient_id: "p2", doctor_id: "d2", service_id: "s1", appointment_date: day(0), appointment_time: "12:30", status: "pending", created_at: now },
    { id: "a3", patient_id: "p3", doctor_id: "d1", service_id: "s4", appointment_date: day(1), appointment_time: "09:30", status: "confirmed", created_at: now },
    { id: "a4", patient_id: "p4", doctor_id: "d2", service_id: "s6", appointment_date: day(2), appointment_time: "17:00", status: "pending", created_at: now },
    { id: "a5", patient_id: "p1", doctor_id: "d1", service_id: "s3", appointment_date: day(-3), appointment_time: "11:00", status: "completed", created_at: now },
    { id: "a6", patient_id: "p2", doctor_id: "d1", service_id: "s5", appointment_date: day(-1), appointment_time: "15:00", status: "cancelled", created_at: now },
  ],
  visits: [
    { id: "v1", patient_id: "p1", doctor_id: "d1", service_id: "s3", visit_date: day(-3), diagnosis: "تسوس في الضرس العلوي", treatment: "حشو تجميلي", notes: "مراجعة بعد 6 أشهر", cost: 250, created_at: now },
    { id: "v2", patient_id: "p3", doctor_id: "d1", service_id: "s1", visit_date: day(-10), diagnosis: "التهاب لثة خفيف", treatment: "تنظيف وغسول", cost: 100, created_at: now },
  ],
});

const KEY = "clinic-mock-db-v1";
let state: DB = seed();
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const stored = JSON.parse(raw) as Partial<DB> & { webhooks?: unknown; settings?: unknown };
      delete stored.webhooks;
      delete stored.settings;
      state = { ...seed(), ...stored };
    }
  } catch { /* ignore */ }
}
function commit(next: DB) {
  state = next;
  if (typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}
const uid = () => Math.random().toString(36).slice(2, 10);

export const db = {
  list<T extends Table>(t: T): DB[T] { load(); return state[t]; },
  create<T extends Table>(t: T, row: Omit<DB[T][number], "id" | "created_at">) {
    const r = { ...row, id: uid(), created_at: new Date().toISOString() } as DB[T][number];
    commit({ ...state, [t]: [r, ...(state[t] as any[])] });
    return r;
  },
  update<T extends Table>(t: T, id: string, patch: Partial<DB[T][number]>) {
    commit({ ...state, [t]: (state[t] as any[]).map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  },
  remove<T extends Table>(t: T, id: string) {
    commit({ ...state, [t]: (state[t] as any[]).filter((r) => r.id !== id) });
  },
  reset() { commit(seed()); },
};

function subscribe(cb: () => void) { listeners.add(cb); return () => listeners.delete(cb); }

export function useTable<T extends Table>(t: T): DB[T] {
  return useSyncExternalStore(subscribe, () => db.list(t), () => seed()[t]);
}
