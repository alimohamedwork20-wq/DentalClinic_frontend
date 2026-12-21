export type Doctor = {
  id: string;
  fullName?: string | null;
  userName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  age?: number | null;
  gender?: number | null;
  specialtyId?: string | null;
  specialtyTitle?: string | null;
  bio?: string | null;
};

export type Specialty = { id: string; title: string };

export type DoctorForm = {
  fullName: string;
  userName: string;
  email: string;
  password: string;
  phoneNumber: string;
  age: string;
  gender: string;
  specialtyId: string;
  bio: string;
};

export type DoctorListInput = {
  filter?: string;
  specialtyId?: string;
  gender?: number;
  sorting: string;
  skipCount: number;
  maxResultCount: number;
};

export const EMPTY_DOCTOR_FORM: DoctorForm = {
  fullName: "",
  userName: "",
  email: "",
  password: "",
  phoneNumber: "",
  age: "",
  gender: "1",
  specialtyId: "",
  bio: "",
};
