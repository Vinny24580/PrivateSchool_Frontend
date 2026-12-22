import { useState } from 'react';

export interface StaffMember {
  id: number;
  name: string;
  dob: string;
  gender: string;
  qualification: string;
  designation: string;
  subject: string;
  salary: string;
}

export type StaffDraft = Omit<StaffMember, 'id'>;

const emptyDraft: StaffDraft = {
  name: '',
  dob: '',
  gender: '',
  qualification: '',
  designation: '',
  subject: '',
  salary: '',
};

/* Holds one staff list (rows) and the "new row" being typed */
export function useStaffList() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [draft, setDraft] = useState<StaffDraft>(emptyDraft);

  const setField = (field: keyof StaffDraft, value: string) =>
    setDraft((prev) => ({ ...prev, [field]: value }));

  const addStaff = () => {
    setStaff((prev) => [...prev, { id: Date.now(), ...draft }]);
    setDraft(emptyDraft);
  };

  const removeStaff = (id: number) =>
    setStaff((prev) => prev.filter((member) => member.id !== id));

  return { staff, draft, setField, addStaff, removeStaff };
}