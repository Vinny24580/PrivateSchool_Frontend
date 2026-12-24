/* One step of a multi-step application form */
export interface FormStep {
  key: string;
  label: string;
  // API se aane wala extra data:
  headCode?: string;
  percentage?: number;
  isFilled?: boolean;
  isLink?: boolean;
  lastUpdated?: string;
  appId?: number | string | null;
  linkUrlCtrl?: string;
  linkUrlAct?: string;
}
