import { useSelector } from 'react-redux';
import type { FormStep } from '../../../common/types/formStep';
import { RootState } from '../../../redux/store';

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

const HEAD_CODE_TO_KEY: Record<string, FormStep['key']> = {
  GenInfo: 'general',
  MgmCom: 'managing-committee',
  MgmComList: 'committee-members',
  Land: 'land-details',
  Build: 'building-details',
  ClassRoom: 'class-rooms',
  Staff: 'staff-statement',
  StaffDetail: 'staff-details',
  Fee: 'fee-structure',
  FeeDetail: 'fee-details',
  Encl: 'enclosures',
};

export const useForm1Steps = () => {
  const form1Heads = useSelector((state: RootState) => state.form1.form1Heads);
  const sideBarHeads = form1Heads?.sideBarHeads;

  const mappedSteps: FormStep[] =
    !sideBarHeads || sideBarHeads.length === 0
      ? steps
      : sideBarHeads.map((item) => ({
          key:
            HEAD_CODE_TO_KEY[item.headCode] ||
            (item.headCode as FormStep['key']),
          label: item.headTitle,
          headCode: item.headCode,
          percentage: item.percentage,
          isFilled: item.isFilled,
          isLink: item.isLink,
          lastUpdated: item.lastUpdated,
          appId: item.appId,
          linkUrlCtrl: item.linkUrlCtrl,
          linkUrlAct: item.linkUrlAct,
        }));

  return {
    steps: mappedSteps,
    overallPercentage: form1Heads?.percentage ?? 0,
    lastUpdated: form1Heads?.lastUpdated ?? '',
  };
};
