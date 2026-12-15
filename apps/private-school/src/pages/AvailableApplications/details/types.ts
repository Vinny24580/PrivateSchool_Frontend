/* ---------- Shape of the data shown in the "View details" drawer ---------- */

export type ApplicationDetails = {
  title: string;
  stats: { value: string; label: string }[];
  /* `optional: true` shows the "If applicable" badge */
  documents: { name: string; optional?: boolean }[];
  fees: { label: string; amount: string }[];
};
