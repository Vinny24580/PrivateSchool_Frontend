import { useState } from 'react';

export interface ClassRoom {
  id: number;
  totalRooms: string;
  lentered: string;
  length: string;
  breadth: string;
  height: string;
  area: string;
  studentsToAdjust: string;
  totalStudents: string;
}

export type ClassRoomDraft = Omit<ClassRoom, 'id'>;

const emptyDraft: ClassRoomDraft = {
  totalRooms: '',
  lentered: '',
  length: '',
  breadth: '',
  height: '',
  area: '',
  studentsToAdjust: '',
  totalStudents: '',
};

/* Holds the classroom rows and the "new row" being typed */
export function useClassRooms() {
  const [rooms, setRooms] = useState<ClassRoom[]>([]);
  const [draft, setDraft] = useState<ClassRoomDraft>(emptyDraft);

  const setField = (field: keyof ClassRoomDraft, value: string) =>
    setDraft((prev) => ({ ...prev, [field]: value }));

  const addRoom = () => {
    setRooms((prev) => [...prev, { id: Date.now(), ...draft }]);
    setDraft(emptyDraft);
  };

  const removeRoom = (id: number) =>
    setRooms((prev) => prev.filter((room) => room.id !== id));

  return { rooms, draft, setField, addRoom, removeRoom };
}