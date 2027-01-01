import { MasterDropdownItem } from '../../../redux/form1/form1Types';

// Redux API response [{ id: 1, name: 'New School' }] ko Mantine Select format [{ value: '1', label: 'New School' }] mein convert karta hai
export const toSelectOptions = (items: MasterDropdownItem[]) =>
  items.map((item) => ({
    value: String(item.id),
    label: item.name,
  }));

// Static / Other options (inhe baad mein API se replace kar sakte hain)
export interface StreamOption {
  id: number | string;
  name: string;
}

export const streamData: StreamOption[] = [
  { id: 1, name: 'Arts' },
  { id: 2, name: 'Commerce' },
  { id: 3, name: 'Science' },
];

export const schemes: string[] = [];
export const yesNoOptions: string[] = ['Yes', 'No'];

/* Form-I > Building Details */
export const otherRooms: string[] = [
  'Office of Head',
  'Staff Room',
  'Office Room',
  'Library',
  'Physics Lab',
  'Biology Lab',
  'Science Lab',
  'Computer Lab',
  'Store Room',
];

// Form-I > Staff Details
export const GenderData: genderOptions[] = [
  { id: 1, name: 'Male' },
  { id: 2, name: 'Female' },
];

export interface genderOptions {
  id: number | string;
  name: string;
}

/* Form-I > Enclosures */
export const enclosureList: string[] = [
  'Recognition Certificate',
  'Registration certificate of Society/Trust/Individual/Individuals of Association/Company with By-Laws',
  'Pattanama/Registry',
  'Sizra of Land',
  'Ownership of Land Certificate',
  'Proposed site plan of building (Map of Building)',
  'Undertaking in the form of affidavit as per Rule 29 and RTE Act/Rule 2011',
  'DTP NOC & CLU or NOC from MC/Local',
  'Proposed Report of C.A. on the Financial Position of the society',
  'School exists in existing school list issued by the Department',
  'Copy of resolution (in case of lessee)',
];
