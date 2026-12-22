import type { FormStep } from '../../../common/types/formStep';

/* Steps shown in the left progress panel of Form-I */
export const steps: FormStep[] = [
  { key: 'general', label: 'General information' },
  { key: 'managing-committee', label: 'Managing Committee' },
  { key: 'committee-members', label: 'Committee members' },
  { key: 'land-details', label: 'Land details' },
  { key: 'building-details', label: 'Building details' },
  { key: 'class-rooms', label: 'Class rooms details' },
  { key: 'staff-statement', label: 'Staff statement' },
  { key: 'staff-details', label: 'Staff details' },
  { key: 'fee-structure', label: 'Fee structure' },
  { key: 'fee-details', label: 'Fee details' },
  { key: 'enclosures', label: 'Enclosures' },
];
