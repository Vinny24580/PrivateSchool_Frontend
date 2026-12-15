/* ---------- Details shown in the "View details" dialog ---------- */

export type ApplicationDetails = {
  title: string;
  stats: { value: string; label: string }[];
  documents: { name: string; optional?: boolean }[];
  fees: { label: string; amount: string }[];
};

/* Keys match the `key` of each item in AvailableApplications.tsx */
export const applicationDetails: Record<string, ApplicationDetails> = {
  'form-1': {
    title: 'Application for Establishment / Upgradation of Private School',
    stats: [
      { value: '11', label: 'Documents' },
      { value: 'PDF', label: 'File type' },
      { value: '30 MB', label: 'Max size each' },
    ],
    documents: [
      { name: 'Recognition Certificate', optional: true },
      {
        name: 'Registration certificate of Society / Trust / Individual / Individuals of Association / Company',
      },
      { name: 'Pattanama / Registry' },
      { name: 'Sizra of Land', optional: true },
      { name: 'Ownership of Land Certificate' },
      { name: 'Proposed site plan of building (Map of Building)' },
      {
        name: 'Undertaking in the form of affidavit as per Rule 29 and RTE Act / Rule 2011',
      },
      { name: 'DTP NOC & CLU or NOC from MC / Local' },
      { name: 'Proposed report of C.A. on the financial position of the society' },
      {
        name: 'School exists in existing school list issued by the Department',
        optional: true,
      },
      { name: 'Copy of resolution (in case of lessee)' },
    ],
    fees: [
      { label: 'Primary', amount: '₹ 1,500' },
      { label: 'Middle', amount: '₹ 2,500' },
      { label: 'High', amount: '₹ 5,500' },
      { label: 'Sr. Sec.', amount: '₹ 10,500' },
    ],
  },

  /* TODO: add the document list and fees for the remaining applications */
  'form-2': {
    title: 'Application for Recognition of Private School',
    stats: [
      { value: '19', label: 'Documents' },
      { value: 'PDF', label: 'File type' },
      { value: '30 MB', label: 'Max size each' },
    ],
    documents: [],
    fees: [],
  },
  noc: {
    title: 'Issuance of No Objection Certificate',
    stats: [
      { value: 'PDF', label: 'File type' },
      { value: '30 MB', label: 'Max size each' },
    ],
    documents: [],
    fees: [],
  },
  review: {
    title: 'Review of Recognition of Private School',
    stats: [
      { value: 'PDF', label: 'File type' },
      { value: '30 MB', label: 'Max size each' },
    ],
    documents: [],
    fees: [],
  },
};