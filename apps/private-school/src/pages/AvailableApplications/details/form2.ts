import type { ApplicationDetails } from './types';

/* Form-II: Recognition of Private School */
export const form2Details: ApplicationDetails = {
  title: 'Application for Recognition of Private School',
  stats: [
    { value: '19', label: 'Documents' },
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
    { name: 'Rules and Regulations for Staff under Rule 162' },
    { name: 'Ownership Title document (in case of Owner)' },
    { name: 'Copy of resolution (in case of lessee)' },
    { name: 'Safety of Building' },
    { name: 'Fire Safety' },
    { name: 'Hygienic Certificate' },
    { name: 'Pledge Money' },
    { name: 'School Record' },
    { name: 'Audit Report' },
  ],
  fees: [
    { label: 'Primary', amount: '₹ 1,500' },
    { label: 'Middle', amount: '₹ 2,500' },
    { label: 'High', amount: '₹ 5,500' },
    { label: 'Sr. Sec.', amount: '₹ 10,500' },
  ],
};
