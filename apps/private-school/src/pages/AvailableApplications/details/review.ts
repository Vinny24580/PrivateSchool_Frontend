import type { ApplicationDetails } from './types';

/* Review of Recognition */
export const reviewDetails: ApplicationDetails = {
  title: 'Application for Review of Recognition',
  stats: [
    { value: '8', label: 'Documents' },
    { value: 'PDF', label: 'File type' },
    { value: '30 MB', label: 'Max size each' },
  ],
  documents: [
    /* Compulsory documents have no badge */
    { name: 'Recognition Certificate' },
    {
      name: 'Undertaking that School fulfills all the norms as per Haryana School Education Rules, 2003 amended time to time.',
    },
    { name: 'Pledge Money' },
    { name: 'Hygienic Certificate', optional: true },
    { name: 'Fire Safety Certificate' },
    { name: 'Building Safety Certificate' },
    {
      name: 'Map of Building duly Signed by Registered Architect and Owner / Lessee',
    },
    { name: 'Last Year Audit Report' },
  ],
  fees: [
    { label: 'Primary', amount: '₹ 1,500' },
    { label: 'Middle', amount: '₹ 2,500' },
    { label: 'High', amount: '₹ 5,500' },
    { label: 'Sr. Sec.', amount: '₹ 10,500' },
  ],
};
