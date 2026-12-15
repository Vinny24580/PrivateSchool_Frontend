import { form1Details } from './details/form1';
import { form2Details } from './details/form2';
import { nocDetails } from './details/noc';
import { reviewDetails } from './details/review';
import type { ApplicationDetails } from './details/types';

/* Re-exported so existing imports of the type keep working */
export type { ApplicationDetails };

/* Keys match the `key` of each item in AvailableApplications.tsx / Login.tsx */
export const applicationDetails: Record<string, ApplicationDetails> = {
  'form-1': form1Details,
  'form-2': form2Details,
  noc: nocDetails,
  review: reviewDetails,
};
