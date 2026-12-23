// Real data from DentalClinic_backend: Patients, Doctors and Specialties.
// Everything the pages render comes from these endpoints, there is no local
// mock store anymore. Appointments and Visits have no backend yet (see the
// pages that use them).
import { useCallback, useEffect, useRef, useState } from "react";

import { PatientService } from "@/services/PatientService";
import { DoctorService } from "@/services/DoctorService";
import { SpecialtyService } from "@/services/SpecialtyService";

const LIST_INPUT = { skipCount: 0, maxResultCount: 100 };

const EMPTY_STATE = {
  patients: [],
  doctors: [],
  specialties: [],
  totals: { patients: 0, doctors: 0, specialties: 0 },
  loading: true,
  errors: [],
};

// Backend DTOs -> the field names the pages already use.
// PatientDto   : fullName, phone, address, gender (1 = male, 2 = female),
//                dateOfBirth, userId
// DoctorDto    : fullName, specialtyId, specialtyTitle, phoneNumber, email,
//                age, gender, bio, userId
// SpecialtyDto : title, description, price, duration ("hh:mm:ss")
export const mapPatient = (patient) => ({
  id: patient.id,
  full_name: patient.fullName,
  phone: patient.phone,
  address: patient.address,
  gender: patient.gender,
  birth_date: patient.dateOfBirth,
  user_id: patient.userId,
  medical_notes: null,
  avatar_url: null,
});

export const mapDoctor = (doctor) => ({
  id: doctor.id,
  name: doctor.fullName,
  specialty_id: doctor.specialtyId,
  specialty: doctor.specialtyTitle,
  phone: doctor.phoneNumber,
  email: doctor.email,
  age: doctor.age,
  gender: doctor.gender,
  bio: doctor.bio,
  user_id: doctor.userId,
  active: true,
  avatar_url: null,
});

export const mapSpecialty = (specialty) => ({
  id: specialty.id,
  name: specialty.title,
  description: specialty.description,
  price: specialty.price,
  duration: specialty.duration,
});

const readList = (result, resource, map, errors) => {
  if (result.status === "fulfilled") {
    return {
      items: (result.value?.items ?? []).map(map),
      total: result.value?.totalCount ?? 0,
    };
  }

  errors.push({
    resource,
    message: result.reason?.message || "Request failed",
  });

  return { items: [], total: 0 };
};

export function useClinicData() {
  const [state, setState] = useState(EMPTY_STATE);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  const reload = useCallback(async () => {
    setState((previous) => ({ ...previous, loading: true }));

    const [patients, doctors, specialties] = await Promise.allSettled([
      PatientService.getList(LIST_INPUT),
      DoctorService.getList(LIST_INPUT),
      SpecialtyService.getList(LIST_INPUT),
    ]);

    if (!mounted.current) return;

    const errors = [];
    const patientList = readList(patients, "patients", mapPatient, errors);
    const doctorList = readList(doctors, "doctors", mapDoctor, errors);
    const specialtyList = readList(specialties, "specialties", mapSpecialty, errors);

    setState({
      patients: patientList.items,
      doctors: doctorList.items,
      specialties: specialtyList.items,
      totals: {
        patients: patientList.total,
        doctors: doctorList.total,
        specialties: specialtyList.total,
      },
      loading: false,
      errors,
    });
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload };
}
