import { useRef, useState } from 'react';

export type CommitteeMember = {
  id: number;
  name: string;
  age: number | string;
  qualification: string;
  profession: string;
  designation: string;
};

export type CommitteeMemberDraft = Omit<CommitteeMember, 'id'>;

const emptyDraft: CommitteeMemberDraft = {
  name: '',
  age: '',
  qualification: '',
  profession: '',
  designation: '',
};

/* State for the Committee members table: the saved rows and the entry row */
export function useCommitteeMembers() {
  const nextId = useRef(1);
  const [members, setMembers] = useState<CommitteeMember[]>([]);
  const [draft, setDraft] = useState<CommitteeMemberDraft>(emptyDraft);

  const setField = <K extends keyof CommitteeMemberDraft>(
    field: K,
    value: CommitteeMemberDraft[K]
  ) => setDraft((current) => ({ ...current, [field]: value }));

  const addMember = () => {
    const id = nextId.current++;
    setMembers((current) => [...current, { id, ...draft }]);
    setDraft(emptyDraft);
  };

  const removeMember = (id: number) =>
    setMembers((current) => current.filter((member) => member.id !== id));

  return { members, draft, setField, addMember, removeMember };
}