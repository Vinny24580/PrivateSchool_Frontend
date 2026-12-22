export interface GenericApiResponse<T = unknown> {
  status: boolean;
  message?: string;
  response: T;
}

export interface MasterDropdownItem {
  id: number;
  name: string;
}

export interface Form1SideBarHead {
  percentage: number;
  lastUpdated: string;
  headTitle: string;
  headCode: string;
  isFilled: boolean;
  isLink: boolean;
  linkUrlCtrl: string;
  linkUrlAct: string;
  appId: number | string | null;
}

export interface Form1HeadsData {
  percentage: number;
  lastUpdated: string;
  sideBarHeads: Form1SideBarHead[];
}

export interface Form1State {
  applicationTypes: MasterDropdownItem[];
  schoolStages: MasterDropdownItem[];
  grantAuthorities: MasterDropdownItem[];
  schoolTypes: MasterDropdownItem[];
  affiliatingBoards: MasterDropdownItem[];
  areaTypes: MasterDropdownItem[];
  moiList: MasterDropdownItem[];
  schoolResidentialDays: MasterDropdownItem[];
  classRanges: MasterDropdownItem[];
  extendedYesNo: MasterDropdownItem[];
  form1Heads: Form1HeadsData | null;

  // Individual Loading States
  applicationTypesLoading: boolean;
  schoolStagesLoading: boolean;
  grantAuthoritiesLoading: boolean;
  schoolTypesLoading: boolean;
  affiliatingBoardsLoading: boolean;
  areaTypesLoading: boolean;
  moiLoading: boolean;
  schoolResidentialDaysLoading: boolean;
  classRangesLoading: boolean;
  extendedYesNoLoading: boolean;
  form1HeadsLoading: boolean;

  // Global Loading & Error
  loading: boolean;
  error: string | null;
}