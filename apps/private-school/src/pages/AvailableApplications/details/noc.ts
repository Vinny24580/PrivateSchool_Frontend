import type { ApplicationDetails } from './types';

/* NOC: Issuance of No Objection Certificate */
export const nocDetails: ApplicationDetails = {
  title: 'Application for Issuance of No Objection Certificate (NOC)',
  stats: [
    { value: '4', label: 'Documents' },
    { value: 'PDF', label: 'File type' },
    { value: '30 MB', label: 'Max size each' },
  ],
  documents: [
    {
      name: 'Scan copy of Recognition Certificate (Issued by Haryana School Education Department)',
    },
    {
      name: 'Scan copy of Approval Certificate of Management Committee / Trust from Haryana School Education Department',
    },
    /* TODO: "Click here to download performa" link is not shown in the drawer yet */
    { name: 'Affidavit stating various declarations' },
    {
      name: 'Undertaking that in case of violation, the decision of the department will be valid after the action of withdrawal of No Objection Certificate by the department',
    },
  ],
  fees: [
    { label: '1st to 5th Class', amount: '₹ 1,000' },
    { label: '1st to 8th Class', amount: '₹ 2,500' },
    { label: '6th to 8th Class', amount: '₹ 2,500' },
    { label: '1st to 10th Class', amount: '₹ 5,000' },
    { label: '1st to 12th Class', amount: '₹ 10,000' },
    { label: '9th to 10th Class', amount: '₹ 5,000' },
    { label: '9th to 12th Class', amount: '₹ 10,000' },
    { label: '11th to 12th Class', amount: '₹ 10,000' },
  ],
};
