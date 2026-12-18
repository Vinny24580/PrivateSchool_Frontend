export interface CaptchaResponse {
  captchaId?: string;
  image?: string;
  captchaCode?: string;
  [key: string]: unknown;
}

export interface PasswordLoginPayload {
  userName: string;
  password: string;
  captchaTxt: string;
  captchaId?: string;
}

export interface LoginOtpPayload {
  otpCode: string;
  mobile: string;
  email: string;
  sessionId: string;
  userId: number;
}

export interface VerifyOtpPayload {
  userName: string;
  otp: string;
}

export interface SchoolRegisterPayload {
  firstName: string;
  middleName?: string;
  lastName: string;
  mobileNo1: string;
  mobileNo2?: string | null;
  emailId: string;
  addressLine1: string | null;
  addressLine2?: string | null;
  addressLine3?: string | null;
  stateLGDCode: number;
  districtLGDCode: number;
  isExistSchoolCategory: boolean;
  [key: string]: unknown;
}

export type DuplicateCheckType = 'Mobile' | 'Mail';

export interface CheckUserDuplicatePayload {
  type: DuplicateCheckType;
  value: string;
}

export interface ForgetPasswordPayload {
  userName: string;
  captchaTxt: string;
  captchaId?: string;
  [key: string]: unknown;
}

export interface ForgetUserNamePayload {
  tokenNumber: string;
  captchaTxt: string;
  captchaId?: string;
  [key: string]: unknown;
}

export interface GenericApiResponse<T = unknown> {
  status?: boolean;
  message?: string;
  response?: T;
  responseData?: T;
  [key: string]: unknown;
}

export interface MasterDropdownItem {
  id: number;
  name: string;
}

export type StateItem = MasterDropdownItem;
export type DistrictItem = MasterDropdownItem;

export interface User {
  userId: number;
  userGuid: string;
  roleName: string;
  roleDesc: string;
  userName: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  mobileNo1: string;
  mobileNo2: string | null;
  emailId: string;
  addressLine1: string;
  addressLine2: string | null;
  addressLine3: string | null;
  departmentName: string;
  departmentId: number;
  roleId: number;
  stateLGDCode: number;
  districtLGDCode: number;
  isEnabled: boolean;
  isExistSchoolCategory: boolean;
  ipAddress: string | null;
  macAddress: string | null;
  sessionId: string | null;
  token?: string;
}

export interface LoginApiResponse {
  status: boolean;
  message?: string;
  response: User;
}

export interface LoginOtpUserDetails {
  userId: number;
  userGuid: string;
  roleName: string;
  roleDesc: string;
  userName: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  mobileNo1: string;
  mobileNo2: string | null;
  emailId: string;
  addressLine1: string;
  addressLine2: string | null;
  addressLine3: string | null;
  departmentName: string;
  departmentId: number;
  roleId: number;
  stateLGDCode: number;
  districtLGDCode: number;
  isEnabled: boolean;
  isExistSchoolCategory: boolean;
  ipAddress: string | null;
  macAddress: string | null;
  sessionId: string | null;
}

export interface LoginOtpResponse {
  token: string;
  userDetails: LoginOtpUserDetails;
  isValidate: boolean;
}

export interface LoginOtpApiResponse {
  status: boolean;
  message?: string;
  response: LoginOtpResponse;
}

export interface AuthState {
  user: User | null;
  sessionId: string | null;
  loading: boolean;
  captchaLoading: boolean;
  duplicateCheckLoading: boolean;
  captchaData: CaptchaResponse | null;
  otpSessionData: LoginOtpResponse | null;
  maskedMobile: string | null;
  successMessage: string | null;
  isDuplicateUser: boolean | null;
  duplicateMessage: string | null;
  // Field-level duplicate states so Mobile and Mail are tracked independently
  isMobileDuplicate: boolean;
  isMailDuplicate: boolean;
  mobileDuplicateMessage: string | null;
  mailDuplicateMessage: string | null;
  error: string | null;
  isAuthenticated: boolean;
  states: StateItem[];
  districts: DistrictItem[];
  statesLoading: boolean;
  districtsLoading: boolean;
}
