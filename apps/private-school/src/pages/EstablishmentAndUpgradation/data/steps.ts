import type { FormStep } from '../../../common/types/formStep';

/* Steps shown in the left progress panel of Form-I */
export const steps: FormStep[] = [
  { key: 'general', label: 'General Information' },
  { key: 'managing-committee', label: 'Managing Committee' },
  { key: 'committee-members', label: 'Committee Members' },
  { key: 'land-details', label: 'Land Details' },
  { key: 'building-details', label: 'Building Details' },
  { key: 'class-rooms', label: 'Class rooms Details' },
  { key: 'staff-statement', label: 'Staff Statement' },
  { key: 'staff-details', label: 'Staff Details' },
  { key: 'fee-structure', label: 'Fee Structure' },
  { key: 'fee-details', label: 'Fee Details' },
  { key: 'enclosures', label: 'Enclosures' },
];
