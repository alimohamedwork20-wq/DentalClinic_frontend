import { DoctorService as doctorApi } from "@/services/DoctorService";
import { SpecialtyService as specialtyApi } from "@/services/SpecialtyService";
import type { DoctorListInput } from "./doctors.types";

export const doctorsService = {
  getList: (input: DoctorListInput) => doctorApi.getList(input),
  create: (payload: Record<string, unknown>) => doctorApi.create(payload),
  update: (id: string, payload: Record<string, unknown>) => doctorApi.update(id, payload),
  remove: (id: string) => doctorApi.remove(id),
  generateResetToken: (userId: string) => doctorApi.generateResetToken(userId),
  getSpecialties: () => specialtyApi.getList({ maxResultCount: 100, sorting: "Title" }),
};
