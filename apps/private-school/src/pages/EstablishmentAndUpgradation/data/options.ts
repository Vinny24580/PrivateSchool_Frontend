import { MasterDropdownItem } from "../../../redux/form1/form1Types";

// Redux API response [{ id: 1, name: 'New School' }] ko Mantine Select format [{ value: '1', label: 'New School' }] mein convert karta hai
export const toSelectOptions = (items: MasterDropdownItem[]) =>
  items.map((item) => ({
    value: String(item.id),
    label: item.name,
  }));

// Static / Other options (inhe baad mein API se replace kar sakte hain)
export const districts: string[] = [];
export const curriculumOptions: string[] = [];
export const schemes: string[] = [];
export const yesNoOptions: string[] = ['Yes', 'No'];
