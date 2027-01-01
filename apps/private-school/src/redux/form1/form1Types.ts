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

export interface Form1MasterData {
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
  ownerTypes: MasterDropdownItem[];
  provisionLaboratory: MasterDropdownItem[];
  form1Heads: Form1HeadsData | null;
}

export type Form1MasterKey = keyof Form1MasterData;

export interface FetchForm1MasterParams {
  keys?: Form1MasterKey | Form1MasterKey[];
  forceRefresh?: boolean;
  appId?: number;
}

export interface FetchSectionDetailsParams {
  appId: number;
  headCode: string;
}

export interface SaveGeneralDetailsPayload {
  appId: number;
  priSchoolEstbType: number;
  nameOfSchool: string;
  stage: number;
  classRangeId: number;
  streams: string;
  provisionalRecoGrantBy: number;
  provisionalRecoOrderNo: string | null;
  provisionalRecoOrderDate: string;
  cdBlock: string | null;
  assembConstituency: string;
  mobile: string;
  teleNum: string | null;
  email: string;
  address: string;
  sectorMohalla: string;
  cityTownVillage: string | null;
  areaType: number;
  areaPlotNo: string;
  districtLgdId: number;
  typeOfSchool: number;
  noOfStudents: number;
  curriType_Class_1_8: number;
  curriType_Class_9_10: number;
  curriType_Class_9_12: number;
  curriType_Class_1_12: number;
  curriType_Class_1_10: number;
  affiliatingBoard: number;
  moi: number;
  isSchoolDayOrResidential: number;
  isSchoolUnderMinority: number;
}

export interface SaveManagingCommitteePayload {
  appId: number;
  name: string;
  schemeOfMgmt: boolean;
  regiNo: string;
  regiAuth: string;
  regiDate: string;
  isCompoMgmtComm: boolean;
  noOfMember: number;
  isSocityRunningAnywhereElse: boolean;
  detailsSocityRunningAnywhereElse: string;
}

export interface ManagingCommitteeMemberItem {
  psMgmtCommListId: number;
  appId: number;
  name: string;
  age: number;
  qualification: string;
  profession: string;
  designation: string;
}

export interface SaveManagingCommitteeMemberPayload {
  appId: number;
  name: string;
  age: number;
  qualification: string;
  profession: string;
  designation: string;
}

export interface RemoveManagingCommitteeMemberPayload {
  appId: number;
  psMgmtCommListId: number;
}

export interface SaveLandDetailsPayload {
  appId: number;
  totalArea: number;
  isPlayground: boolean;
  playgroundArea: number;
  playgroundDistance: number;
  ownerType: number;
  ownerName: string;
  isOwnerhipDocAttached: boolean;
  lessorName: string;
  address1: string;
  address2: string;
  address3: string;
  country: number;
  lessorState: number;
  lessorDistrict: number;
  lessorZipCode: string;
  lesseeName: string;
  isAuhorized: boolean;
  isResolutionAttached: boolean;
  khewat: string;
  khasraNo: string;
  killa: string;
  plotNo: string;
  isOnePatch: boolean;
  noOfPatch: number;
  isSizraAttached: boolean;
  isEaslyApproachable: boolean;
}

export interface BuildingOtherRoomPayload {
  roomType: string;
  lentered: boolean;
  length: string;
  breadth: string;
  height: string;
}

export interface SaveBuildingDetailsPayload {
  appId: number;
  isPlanAttached: boolean;
  coveredArea: number;
  groundCoverage: number;
  coveredPercentage: number;
  totalCoveredArea: number;
  far: string;
  totalRooms: number;
  noOfClassRooms: number;
  sizeNewSchool: string;
  sizeExistingSchool: string;
  isStairsNewSchool: boolean;
  stairSizeNewSchool: string;
  isStairsExistingSchool: boolean;
  stairSizeExistingSchool: string;
  isRampNewSchool: boolean;
  rampSizeNewSchool: string;
  isRampExistingSchool: boolean;
  rampSizeExistingSchool: string;
  laboratory: string;
  isDirinkingWaterFacility: boolean;
  modeOfSupply: string;
  isSeparateToilets: boolean;
  noOfToiletsGirls: number;
  noOfToiletsBoys: number;
  isLibraryProvision: number;
  noOfBooks: number;
  otherRooms: BuildingOtherRoomPayload[];
}

export interface ClassRoomItem {
  psClassRoomId: number;
  appId: number;
  total_Rooms: number;
  lentered: boolean;
  length: string;
  breadth: string;
  height: string;
  area_SqFtEeachRoom: string;
  noOfStudentsToBeAdjustment: number;
  totalNoOfStudents: number;
}

export interface SaveClassRoomDetailsPayload {
  appId: number;
  total_Rooms: number;
  lentered: boolean;
  length: string;
  breadth: string;
  height: string;
  area_SqFtEeachRoom: string;
  noOfStudentsToBeAdjustment: number;
  totalNoOfStudents: number;
}

export interface RemoveClassRoomDetailPayload {
  appId: number;
  psClassRoomId: number;
}

export interface SaveStaffStatementPayload {
  appId: number;
  isPayScaleAsAppendixA: boolean;
  isRuleUnder162: boolean;
  payHeadOfInsti: number;
  payLecturer: number;
  payMaster: number;
  payTeacher: number;
  payNonTeach: number;
}

export interface StaffDetailItem {
  psStaffStatementId: number;
  appId: number;
  staffName: string;
  dateOfBirth: string;
  gender: number;
  qualification: string;
  designation: string;
  subject: string;
  salary: number;
  staffType: number;
}

export interface SaveStaffDetailPayload {
  appId: number;
  staffName: string;
  dateOfBirth: string;
  gender: number;
  qualification: string;
  designation: string;
  subject: string;
  salary: number;
  staffType: number;
}

export interface RemoveStaffDetailPayload {
  appId: number;
  psStaffStatementId: number;
}

export interface SaveFeeStructurePayload {
  appId: number;
  isClassWiseFee: boolean;
  isDisplayedOnNoticeBoard: boolean;
  isIssueFeeReceipt: boolean;
  isChargeAsRule: boolean;
}

export interface FeeDetailItem {
  psFeeDetailId: number;
  appId: number;
  className: string;
  stream?: string | null;
  totalStrength: number;
  admissionFeesPerStudent: number;
  annualChargesPerStudent: number;
  tuitionFeesPerStudent: number;
  anyOtherFeesPerStudent: number;
  feeType: number; // 1 = Actual, 2 = Proposed
}

export interface SaveFeeDetailPayload {
  appId: number;
  className: string;
  stream: string;
  totalStrength: number;
  admissionFeesPerStudent: number;
  annualChargesPerStudent: number;
  tuitionFeesPerStudent: number;
  anyOtherFeesPerStudent: number;
  feeType: number; // 1 = Actual, 2 = Proposed
}

export interface RemoveFeeDetailPayload {
  appId: number;
  psFeeDetailId: number;
}

export interface Form1State extends Form1MasterData {
  loadingByKey: Record<Form1MasterKey, boolean>;
  loading: boolean;
  error: string | null;

  savingGeneralDetails: boolean;
  saveGeneralDetailsError: string | null;
  saveGeneralDetailsSuccess: string | null;
  savedAppId: number | null;

  savingManagingCommittee: boolean;
  saveManagingCommitteeError: string | null;
  saveManagingCommitteeSuccess: string | null;

  savingLandDetails: boolean;
  saveLandDetailsError: string | null;
  saveLandDetailsSuccess: string | null;

  committeeMembers: ManagingCommitteeMemberItem[];
  loadingCommitteeMembers: boolean;
  committeeMembersError: string | null;
  savingCommitteeMember: boolean;
  removingCommitteeMemberId: number | null;
  committeeMemberActionError: string | null;
  committeeMemberActionSuccess: string | null;

  savingBuildingDetails: boolean;
  saveBuildingDetailsError: string | null;
  saveBuildingDetailsSuccess: string | null;

  classRooms: ClassRoomItem[];
  savingClassRoom: boolean;
  removingClassRoomId: number | null;
  classRoomActionError: string | null;
  classRoomActionSuccess: string | null;

  savingStaffStatement: boolean;
  staffStatementError: string | null;

  staffDetails: StaffDetailItem[];
  savingStaffDetail: boolean;
  removingStaffDetailId: number | null;
  staffDetailActionError: string | null;
  staffDetailActionSuccess: string | null;

  savingFeeStructure: boolean;
  saveFeeStructureError: string | null;
  saveFeeStructureSuccess: string | null;

  feeDetails: FeeDetailItem[];
  savingFeeDetail: boolean;
  removingFeeDetailId: number | null;
  feeDetailActionError: string | null;
  feeDetailActionSuccess: string | null;

  activeSectionHeadCode: string | null;
  activeSectionDetails: unknown | null;
  loadingSectionDetails: boolean;
  sectionDetailsError: string | null;
}
