import {
  createAsyncThunk,
  createSlice,
  PayloadAction,
  ThunkDispatch,
  UnknownAction,
} from '@reduxjs/toolkit';
import {
  FetchForm1MasterParams,
  FetchSectionDetailsParams,
  Form1HeadsData,
  Form1MasterData,
  Form1MasterKey,
  Form1State,
  GenericApiResponse,
  ManagingCommitteeMemberItem,
  MasterDropdownItem,
  RemoveManagingCommitteeMemberPayload,
  SaveGeneralDetailsPayload,
  SaveLandDetailsPayload,
  SaveManagingCommitteeMemberPayload,
  SaveManagingCommitteePayload,
  SaveBuildingDetailsPayload,
  ClassRoomItem,
  SaveClassRoomDetailsPayload,
  RemoveClassRoomDetailPayload,
  SaveStaffStatementPayload,
  StaffDetailItem,
  SaveStaffDetailPayload,
  RemoveStaffDetailPayload,
  SaveFeeStructurePayload,
  SaveFeeDetailPayload,
  RemoveFeeDetailPayload,
  FeeDetailItem,
} from './form1Types';
import { apiInstance } from '../api';

export const DEFAULT_FALLBACK_APP_ID = 26464;

const MASTER_ENDPOINTS: Record<Form1MasterKey, string> = {
  applicationTypes: '/Form1/GetApplicationType',
  schoolStages: '/Form1/GetSchoolStages',
  grantAuthorities: '/Form1/GetGrantAuthorities',
  schoolTypes: '/Form1/GetSchoolType',
  affiliatingBoards: '/Form1/GetAffiliatingBoards',
  areaTypes: '/Form1/GetAreaType',
  moiList: '/Form1/GetMOI',
  schoolResidentialDays: '/Form1/GetSchoolResidentialDay',
  classRanges: '/Form1/GetClassRange',
  extendedYesNo: '/Form1/GetExtendedYesNo',
  ownerTypes: '/Form1/GetOwnerType',
  provisionLaboratory: '/Form1/GetProvisionLaboratory',
  form1Heads: '/Form1/GetForm1Heads',
};

const ALL_MASTER_KEYS = Object.keys(MASTER_ENDPOINTS) as Form1MasterKey[];

const extractErrorMessage = (error: unknown, fallback: string): string => {
  const err = error as {
    response?: {
      data?: {
        message?: string;
        title?: string;
        errors?: Record<string, string[]>;
        response?: {
          msg?: string;
          message?: string;
        };
      };
    };
    message?: string;
  };

  const data = err?.response?.data;

  if (data?.errors && typeof data.errors === 'object') {
    const validationMessages = Object.values(data.errors)
      .flat()
      .filter(Boolean);
    if (validationMessages.length > 0) {
      return validationMessages.join(' ');
    }
  }

  return (
    data?.response?.msg ||
    data?.response?.message ||
    data?.message ||
    data?.title ||
    err?.message ||
    fallback
  );
};

// Case-insensitive helper for normalizing PascalCase & camelCase API fields
const pickField = (
  obj: Record<string, unknown>,
  ...keys: string[]
): unknown => {
  for (const k of keys) {
    if (k in obj && obj[k] !== undefined && obj[k] !== null) {
      return obj[k];
    }
  }
  const lowerMap = new Map<string, unknown>();
  Object.entries(obj).forEach(([k, v]) => lowerMap.set(k.toLowerCase(), v));
  for (const k of keys) {
    const val = lowerMap.get(k.toLowerCase());
    if (val !== undefined && val !== null) {
      return val;
    }
  }
  return undefined;
};

const normalizeCommitteeMember = (
  raw: unknown,
  fallbackAppId: number
): ManagingCommitteeMemberItem | null => {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const idVal = pickField(
    obj,
    'psMgmtCommListId',
    'PsMgmtCommListId',
    'id',
    'Id',
    'memberId',
    'MemberId'
  );
  const appIdVal = pickField(obj, 'appId', 'AppId');
  const nameVal = pickField(obj, 'name', 'Name', 'memberName', 'MemberName');
  const ageVal = pickField(obj, 'age', 'Age');
  const qualVal = pickField(obj, 'qualification', 'Qualification');
  const profVal = pickField(obj, 'profession', 'Profession');
  const desigVal = pickField(obj, 'designation', 'Designation');

  return {
    psMgmtCommListId: Number(idVal ?? 0),
    appId: Number(appIdVal ?? fallbackAppId),
    name: nameVal !== undefined ? String(nameVal) : '',
    age: Number(ageVal ?? 0),
    qualification: qualVal !== undefined ? String(qualVal) : '',
    profession: profVal !== undefined ? String(profVal) : '',
    designation: desigVal !== undefined ? String(desigVal) : '',
  };
};

const normalizeClassRoomItem = (
  raw: unknown,
  fallbackAppId: number
): ClassRoomItem | null => {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const idVal = pickField(
    obj,
    'PSClassRoomId',
    'psClassRoomId',
    'id',
    'Id',
    'classRoomId',
    'ClassRoomId'
  );
  const appIdVal = pickField(obj, 'AppId', 'appId');
  const totalRoomsVal = pickField(
    obj,
    'TotalRooms',
    'totalRooms',
    'total_Rooms',
    'Total_Rooms'
  );
  const lenteredVal = pickField(obj, 'Lentered', 'lentered');
  const lengthVal = pickField(obj, 'Length', 'length');
  const breadthVal = pickField(obj, 'Breadth', 'breadth');
  const heightVal = pickField(obj, 'Height', 'height');
  const areaVal = pickField(
    obj,
    'AreaSqft',
    'areaSqft',
    'area_SqFtEeachRoom',
    'Area_SqFtEeachRoom',
    'area',
    'Area'
  );
  const adjStudentsVal = pickField(
    obj,
    'NoOfStudentsToBeAdjustment',
    'noOfStudentsToBeAdjustment',
    'noOfStudentsToBeAdjusted',
    'studentsToAdjust'
  );
  const totalStudentsVal = pickField(
    obj,
    'TotalNoOfStudents',
    'totalNoOfStudents',
    'totalStudents',
    'TotalStudents'
  );

  const isLentered =
    lenteredVal === true ||
    lenteredVal === 1 ||
    String(lenteredVal).trim().toLowerCase() === 'true' ||
    String(lenteredVal).trim().toLowerCase() === 'yes';

  return {
    psClassRoomId: Number(idVal ?? 0),
    appId: Number(appIdVal ?? fallbackAppId),
    total_Rooms: Number(totalRoomsVal ?? 0),
    lentered: isLentered,
    length:
      lengthVal !== undefined && lengthVal !== null ? String(lengthVal) : '',
    breadth:
      breadthVal !== undefined && breadthVal !== null ? String(breadthVal) : '',
    height:
      heightVal !== undefined && heightVal !== null ? String(heightVal) : '',
    area_SqFtEeachRoom:
      areaVal !== undefined && areaVal !== null ? String(areaVal) : '',
    noOfStudentsToBeAdjustment: Number(adjStudentsVal ?? 0),
    totalNoOfStudents: Number(totalStudentsVal ?? 0),
  };
};

const normalizeStaffDetailItem = (
  raw: unknown,
  fallbackAppId: number
): StaffDetailItem | null => {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const idVal = pickField(
    obj,
    'psStaffStatementId',
    'PsStaffStatementId',
    'PSStaffStatementId',
    'staffStatementId',
    'StaffStatementId',
    'id',
    'Id'
  );
  const appIdVal = pickField(obj, 'appId', 'AppId');
  const nameVal = pickField(obj, 'staffName', 'StaffName', 'name', 'Name');
  const dobVal = pickField(obj, 'dateOfBirth', 'DateOfBirth', 'dob', 'DOB');
  const genderVal = pickField(obj, 'gender', 'Gender');
  const qualVal = pickField(obj, 'qualification', 'Qualification');
  const desigVal = pickField(obj, 'designation', 'Designation');
  const subjectVal = pickField(obj, 'subject', 'Subject');
  const salaryVal = pickField(obj, 'salary', 'Salary');
  const typeVal = pickField(obj, 'Type', 'type');
  const staffTypeVal = pickField(obj, 'staffType', 'StaffType');

  let parsedGender = Number(genderVal ?? 0);
  if (Number.isNaN(parsedGender)) {
    const gStr = String(genderVal ?? '')
      .trim()
      .toLowerCase();
    if (gStr === 'male') parsedGender = 1;
    else if (gStr === 'female') parsedGender = 2;
    else if (gStr === 'other' || gStr === 'transgender') parsedGender = 3;
    else parsedGender = 0;
  }

  let parsedStaffType = Number(typeVal ?? 0);
  if (Number.isNaN(parsedStaffType) || parsedStaffType <= 0) {
    const numericSt = Number(staffTypeVal ?? 0);
    if (!Number.isNaN(numericSt) && numericSt > 0) {
      parsedStaffType = numericSt;
    } else if (
      typeof staffTypeVal === 'string' &&
      staffTypeVal.trim().toLowerCase().includes('proposed')
    ) {
      parsedStaffType = 2;
    } else {
      parsedStaffType = 1;
    }
  }

  return {
    psStaffStatementId: Number(idVal ?? 0),
    appId: Number(appIdVal ?? fallbackAppId),
    staffName: nameVal !== undefined && nameVal !== null ? String(nameVal) : '',
    dateOfBirth: dobVal !== undefined && dobVal !== null ? String(dobVal) : '',
    gender: parsedGender,
    qualification:
      qualVal !== undefined && qualVal !== null ? String(qualVal) : '',
    designation:
      desigVal !== undefined && desigVal !== null ? String(desigVal) : '',
    subject:
      subjectVal !== undefined && subjectVal !== null ? String(subjectVal) : '',
    salary: Number(salaryVal ?? 0),
    staffType: parsedStaffType,
  };
};

const normalizeFeeDetailItem = (
  raw: unknown,
  fallbackAppId: number
): FeeDetailItem | null => {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const idVal = pickField(
    obj,
    'psFeeDetailId',
    'PsFeeDetailId',
    'PSFeeDetailId',
    'feeDetailId',
    'FeeDetailId',
    'id',
    'Id'
  );
  const appIdVal = pickField(obj, 'appId', 'AppId');
  const classVal = pickField(
    obj,
    'className',
    'ClassName',
    'class',
    'Class',
    'classId',
    'ClassId'
  );
  const feeHeadVal = pickField(
    obj,
    'feeHead',
    'FeeHead',
    'feeType',
    'FeeType',
    'particulars',
    'Particulars'
  );
  const amountVal = pickField(
    obj,
    'amount',
    'Amount',
    'feeAmount',
    'FeeAmount',
    'annualFee',
    'AnnualFee'
  );

  return {
    psFeeDetailId: Number(idVal ?? 0),
    appId: Number(appIdVal ?? fallbackAppId),
    className:
      classVal !== undefined && classVal !== null ? String(classVal) : '',
    feeHead:
      feeHeadVal !== undefined && feeHeadVal !== null ? String(feeHeadVal) : '',
    amount: Number(amountVal ?? 0),
  };
};

// Extracts appId reliably from any API response shape
const extractAppIdFromResponse = (raw: unknown): number => {
  if (!raw) return 0;

  if (typeof raw === 'number' && raw > 0) {
    return raw;
  }

  if (
    typeof raw === 'string' &&
    !Number.isNaN(Number(raw)) &&
    Number(raw) > 0
  ) {
    return Number(raw);
  }

  if (Array.isArray(raw) && raw.length > 0) {
    return extractAppIdFromResponse(raw[0]);
  }

  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const idVal = pickField(obj, 'appId', 'AppId');
    const numId = Number(idVal ?? 0);
    if (numId > 0) return numId;

    for (const nestedKey of ['data', 'result', 'details', 'generalDetails']) {
      if (obj[nestedKey] && typeof obj[nestedKey] === 'object') {
        const nestedId = extractAppIdFromResponse(obj[nestedKey]);
        if (nestedId > 0) return nestedId;
      }
    }
  }

  return 0;
};

const resolveActiveAppId = (
  explicitId: number | null | undefined,
  storeSavedId: number | null | undefined
): number => {
  if (explicitId && Number(explicitId) > 0) {
    return Number(explicitId);
  }
  if (storeSavedId && Number(storeSavedId) > 0) {
    return Number(storeSavedId);
  }
  return DEFAULT_FALLBACK_APP_ID;
};

interface SetSingleMasterPayload<K extends Form1MasterKey = Form1MasterKey> {
  key: K;
  data: Form1MasterData[K];
}

export const fetchForm1Master = createAsyncThunk<
  void,
  FetchForm1MasterParams | Form1MasterKey | Form1MasterKey[] | void,
  { state: { form1: Form1State }; rejectValue: string }
>(
  'form1/fetchForm1Master',
  async (arg, { dispatch, getState, rejectWithValue }) => {
    const { form1 } = getState();

    let targetKeys: Form1MasterKey[] = ALL_MASTER_KEYS;
    let forceRefresh = false;
    let explicitAppId: number | undefined = undefined;

    if (typeof arg === 'string') {
      targetKeys = [arg];
    } else if (Array.isArray(arg)) {
      targetKeys = arg;
    } else if (arg && typeof arg === 'object') {
      forceRefresh = Boolean(arg.forceRefresh);
      explicitAppId = arg.appId;
      if (arg.keys) {
        targetKeys = Array.isArray(arg.keys) ? arg.keys : [arg.keys];
      }
    }

    const keysToFetch = targetKeys.filter((key) => {
      if (form1.loadingByKey[key]) return false;
      if (forceRefresh) return true;

      if (key === 'form1Heads') {
        return form1.form1Heads === null;
      }
      return form1[key].length === 0;
    });

    if (keysToFetch.length === 0) {
      return;
    }

    dispatch(setKeysLoading({ keys: keysToFetch, isLoading: true }));

    const errors: string[] = [];

    await Promise.allSettled(
      keysToFetch.map(async (key) => {
        try {
          const endpoint = MASTER_ENDPOINTS[key];
          const resolvedHeadsAppId = resolveActiveAppId(
            explicitAppId,
            form1.savedAppId
          );

          const response = await apiInstance.get<GenericApiResponse<unknown>>(
            endpoint,
            key === 'form1Heads'
              ? { params: { appId: resolvedHeadsAppId } }
              : undefined
          );

          if (response.data?.status === false) {
            throw new Error(response.data?.message || `Failed to load ${key}`);
          }

          const rawData = response.data?.response;

          if (key === 'form1Heads') {
            const heads = rawData as Form1HeadsData | null;
            const sideBarHeads = Array.isArray(heads?.sideBarHeads)
              ? heads.sideBarHeads
              : [];

            const formattedHeads: Form1HeadsData | null =
              heads && typeof heads === 'object'
                ? {
                    percentage: heads.percentage ?? 0,
                    lastUpdated: heads.lastUpdated ?? '',
                    sideBarHeads,
                  }
                : null;

            dispatch(
              setSingleMasterData({ key: 'form1Heads', data: formattedHeads })
            );

            const headWithAppId = sideBarHeads.find((h) => {
              const rawHeadAppId = pickField(
                h as unknown as Record<string, unknown>,
                'appId',
                'AppId'
              );
              return rawHeadAppId !== null && Number(rawHeadAppId) > 0;
            });

            if (headWithAppId) {
              const validHeadAppId = Number(
                pickField(
                  headWithAppId as unknown as Record<string, unknown>,
                  'appId',
                  'AppId'
                )
              );
              dispatch(setSavedAppId(validHeadAppId));
            } else {
              const rootAppId = extractAppIdFromResponse(heads);
              if (rootAppId > 0) {
                dispatch(setSavedAppId(rootAppId));
              }
            }
          } else {
            const list = Array.isArray(rawData)
              ? (rawData as MasterDropdownItem[])
              : [];
            dispatch(setSingleMasterData({ key, data: list }));
          }
        } catch (err) {
          errors.push(extractErrorMessage(err, `Failed to load ${key}`));
        } finally {
          dispatch(setKeysLoading({ keys: [key], isLoading: false }));
        }
      })
    );

    if (errors.length > 0) {
      return rejectWithValue(errors[0]);
    }

    return;
  }
);

export const fetchForm1SectionDetails = createAsyncThunk<
  { headCode: string; data: unknown; extractedAppId: number },
  FetchSectionDetailsParams,
  { state: { form1: Form1State }; rejectValue: string }
>(
  'form1/fetchForm1SectionDetails',
  async ({ appId, headCode }, { getState, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(appId, getState().form1.savedAppId);
    try {
      const response = await apiInstance.get<GenericApiResponse<unknown>>(
        '/Form1/GetForm1SectionDetails',
        {
          params: {
            AppId: resolvedId,
            headCode: headCode,
          },
        }
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message ||
            `Failed to fetch section details for ${headCode}`
        );
      }

      const sectionData = response.data?.response ?? null;
      const extractedAppId = extractAppIdFromResponse(sectionData);

      return {
        headCode,
        data: sectionData,
        extractedAppId,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(
          err,
          `Failed to fetch section details for ${headCode}`
        )
      );
    }
  }
);

export const saveForm1GeneralDetails = createAsyncThunk<
  { message: string; appId: number },
  SaveGeneralDetailsPayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveGeneralDetails',
  async (payload, { getState, dispatch, rejectWithValue }) => {
    const requestPayload: SaveGeneralDetailsPayload = {
      ...payload,
      appId: resolveActiveAppId(payload.appId, getState().form1.savedAppId),
    };

    try {
      const response = await apiInstance.post<
        GenericApiResponse<{ appId?: number; id?: number } | number | null>
      >('/Form1/SaveGeneralDetails', requestPayload);

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save General Details'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);

      const finalAppId = resolveActiveAppId(
        extractedId > 0 ? extractedId : requestPayload.appId,
        getState().form1.savedAppId
      );

      dispatch(setSavedAppId(finalAppId));
      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message || 'General Details saved successfully.',
        appId: finalAppId,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save General Details')
      );
    }
  }
);

export const saveForm1ManagingCommittee = createAsyncThunk<
  { message: string },
  SaveManagingCommitteePayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveManagingCommittee',
  async (payload, { getState, dispatch, rejectWithValue }) => {
    const finalPayload: SaveManagingCommitteePayload = {
      ...payload,
      appId: resolveActiveAppId(payload.appId, getState().form1.savedAppId),
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveManagingCommittee',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save Managing Committee details'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);
      if (extractedId > 0) {
        dispatch(setSavedAppId(extractedId));
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message ||
          'Managing Committee details saved successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save Managing Committee details')
      );
    }
  }
);

export const saveForm1LandDetails = createAsyncThunk<
  { message: string },
  SaveLandDetailsPayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveLandDetails',
  async (payload, { getState, dispatch, rejectWithValue }) => {
    const finalPayload: SaveLandDetailsPayload = {
      ...payload,
      appId: resolveActiveAppId(payload.appId, getState().form1.savedAppId),
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveLandDetails',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save Land Details'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);
      if (extractedId > 0) {
        dispatch(setSavedAppId(extractedId));
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message: response.data?.message || 'Land Details saved successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save Land Details')
      );
    }
  }
);

export const fetchManagingCommitteeMembers = createAsyncThunk<
  ManagingCommitteeMemberItem[],
  number | void,
  { state: { form1: Form1State }; rejectValue: string }
>(
  'form1/fetchManagingCommitteeMembers',
  async (appIdArg, { getState, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      typeof appIdArg === 'number' ? appIdArg : undefined,
      getState().form1.savedAppId
    );

    try {
      const response = await apiInstance.get<GenericApiResponse<unknown>>(
        '/Form1/GetManagingCommitteeMembers',
        {
          params: {
            AppId: resolvedId,
          },
        }
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to load Managing Committee members'
        );
      }

      const raw = response.data?.response;
      let list: unknown[] = [];

      if (Array.isArray(raw)) {
        list = raw;
      } else if (raw && typeof raw === 'object') {
        const obj = raw as Record<string, unknown>;
        if (Array.isArray(obj.members)) {
          list = obj.members;
        } else if (Array.isArray(obj.data)) {
          list = obj.data;
        } else if (Array.isArray(obj.list)) {
          list = obj.list;
        }
      }

      return list
        .map((item) => normalizeCommitteeMember(item, resolvedId))
        .filter((item): item is ManagingCommitteeMemberItem => item !== null);
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to load Managing Committee members')
      );
    }
  }
);

export const saveManagingCommitteeMember = createAsyncThunk<
  { message: string },
  SaveManagingCommitteeMemberPayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveManagingCommitteeMember',
  async (payload, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );

    const finalPayload: SaveManagingCommitteeMemberPayload = {
      ...payload,
      appId: resolvedId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveManagingCommitteeMember',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to add committee member'
        );
      }

      await dispatch(fetchManagingCommitteeMembers(resolvedId));
      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message || 'Committee member added successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to add committee member')
      );
    }
  }
);

export const removeManagingCommitteeMember = createAsyncThunk<
  { message: string; psMgmtCommListId: number },
  RemoveManagingCommitteeMemberPayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/removeManagingCommitteeMember',
  async (payload, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );

    const finalPayload: RemoveManagingCommitteeMemberPayload = {
      appId: resolvedId,
      psMgmtCommListId: payload.psMgmtCommListId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/RemoveManagingCommitteeMember',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to remove committee member'
        );
      }

      await dispatch(fetchManagingCommitteeMembers(resolvedId));
      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message || 'Committee member removed successfully.',
        psMgmtCommListId: payload.psMgmtCommListId,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to remove committee member')
      );
    }
  }
);

export const saveForm1BuildingDetails = createAsyncThunk<
  { message: string },
  SaveBuildingDetailsPayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveBuildingDetails',
  async (payload, { getState, dispatch, rejectWithValue }) => {
    const finalPayload: SaveBuildingDetailsPayload = {
      ...payload,
      appId: resolveActiveAppId(payload.appId, getState().form1.savedAppId),
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveBuildingDetails',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save Building Details'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);
      if (extractedId > 0) {
        dispatch(setSavedAppId(extractedId));
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message || 'Building Details saved successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save Building Details')
      );
    }
  }
);

export const saveForm1ClassRoomDetails = createAsyncThunk<
  { message: string },
  { payload: SaveClassRoomDetailsPayload; headCode?: string },
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveClassRoomDetails',
  async ({ payload, headCode }, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );
    const finalPayload: SaveClassRoomDetailsPayload = {
      ...payload,
      appId: resolvedId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveClassRoomDetails',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to add classroom details'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);
      const activeId = extractedId > 0 ? extractedId : resolvedId;
      if (extractedId > 0) {
        dispatch(setSavedAppId(extractedId));
      }

      const targetHeadCode =
        headCode || getState().form1.activeSectionHeadCode || 'CLASS_ROOM';
      if (targetHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: activeId,
            headCode: targetHeadCode,
          })
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message || 'Classroom details added successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to add classroom details')
      );
    }
  }
);

export const removeForm1ClassRoomDetails = createAsyncThunk<
  { message: string; psClassRoomId: number },
  { payload: RemoveClassRoomDetailPayload; headCode?: string },
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/RemoveClassRoomDetail',
  async ({ payload, headCode }, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );
    const finalPayload: RemoveClassRoomDetailPayload = {
      appId: resolvedId,
      psClassRoomId: payload.psClassRoomId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/RemoveClassRoomDetail',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to remove classroom details'
        );
      }

      const targetHeadCode =
        headCode || getState().form1.activeSectionHeadCode || 'CLASS_ROOM';
      if (targetHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: resolvedId,
            headCode: targetHeadCode,
          })
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message:
          response.data?.message || 'Classroom details removed successfully.',
        psClassRoomId: payload.psClassRoomId,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to remove classroom details')
      );
    }
  }
);

export const saveForm1StaffStatement = createAsyncThunk<
  unknown,
  SaveStaffStatementPayload,
  { rejectValue: string }
>('form1/saveStaffStatement', async (payload, { rejectWithValue }) => {
  try {
    const response = await apiInstance.post(
      '/Form1/SaveStaffStatement',
      payload
    );
    return response.data;
  } catch (error: unknown) {
    return rejectWithValue(
      extractErrorMessage(error, 'Failed to save staff statement.')
    );
  }
});

export const saveForm1StaffDetails = createAsyncThunk<
  { message: string },
  { payload: SaveStaffDetailPayload; headCode?: string },
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveStaffDetails',
  async ({ payload, headCode }, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );
    const finalPayload: SaveStaffDetailPayload = {
      ...payload,
      appId: resolvedId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveStaffDetails',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save staff details'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);
      const activeId = extractedId > 0 ? extractedId : resolvedId;
      if (extractedId > 0) {
        dispatch(setSavedAppId(extractedId));
      }

      const targetHeadCode =
        headCode || getState().form1.activeSectionHeadCode || 'STAFF_DETAILS';
      if (targetHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: activeId,
            headCode: targetHeadCode,
          })
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message: response.data?.message || 'Staff details added successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save staff details')
      );
    }
  }
);

export const removeForm1StaffDetail = createAsyncThunk<
  { message: string; psStaffStatementId: number },
  { payload: RemoveStaffDetailPayload; headCode?: string },
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/removeStaffDetail',
  async ({ payload, headCode }, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );
    const finalPayload: RemoveStaffDetailPayload = {
      appId: resolvedId,
      psStaffStatementId: payload.psStaffStatementId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/RemoveStaffDetail',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to remove staff detail'
        );
      }

      const targetHeadCode =
        headCode || getState().form1.activeSectionHeadCode || 'STAFF_DETAILS';
      if (targetHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: resolvedId,
            headCode: targetHeadCode,
          })
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message: response.data?.message || 'Staff detail removed successfully.',
        psStaffStatementId: payload.psStaffStatementId,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to remove staff detail')
      );
    }
  }
);

export const saveForm1FeeStructure = createAsyncThunk<
  { message: string },
  { payload: SaveFeeStructurePayload; headCode?: string },
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveFeeStructure',
  async ({ payload, headCode }, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );
    const finalPayload: SaveFeeStructurePayload = {
      ...payload,
      appId: resolvedId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveFeeStructure',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save Fee Structure'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);
      const activeId = extractedId > 0 ? extractedId : resolvedId;
      if (extractedId > 0) {
        dispatch(setSavedAppId(extractedId));
      }

      const targetHeadCode =
        headCode || getState().form1.activeSectionHeadCode || '';
      if (targetHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: activeId,
            headCode: targetHeadCode,
          })
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message: response.data?.message || 'Fee Structure saved successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save Fee Structure')
      );
    }
  }
);

export const saveForm1FeeDetail = createAsyncThunk<
  { message: string },
  { payload: SaveFeeDetailPayload; headCode?: string },
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/saveFeeDetail',
  async ({ payload, headCode }, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );
    const finalPayload: SaveFeeDetailPayload = {
      ...payload,
      appId: resolvedId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/SaveFeeDetail',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save fee detail'
        );
      }

      const extractedId = extractAppIdFromResponse(response.data?.response);
      const activeId = extractedId > 0 ? extractedId : resolvedId;
      if (extractedId > 0) {
        dispatch(setSavedAppId(extractedId));
      }

      const targetHeadCode =
        headCode || getState().form1.activeSectionHeadCode || 'FEE_DETAILS';
      if (targetHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: activeId,
            headCode: targetHeadCode,
          })
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message: response.data?.message || 'Fee detail added successfully.',
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to save fee detail')
      );
    }
  }
);

export const removeForm1FeeDetail = createAsyncThunk<
  { message: string; psFeeDetailId: number },
  { payload: RemoveFeeDetailPayload; headCode?: string },
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>(
  'form1/removeFeeDetail',
  async ({ payload, headCode }, { getState, dispatch, rejectWithValue }) => {
    const resolvedId = resolveActiveAppId(
      payload.appId,
      getState().form1.savedAppId
    );
    const finalPayload: RemoveFeeDetailPayload = {
      appId: resolvedId,
      psFeeDetailId: payload.psFeeDetailId,
    };

    try {
      const response = await apiInstance.post<GenericApiResponse<unknown>>(
        '/Form1/RemoveFeeDetail',
        finalPayload
      );

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to remove fee detail'
        );
      }

      const targetHeadCode =
        headCode || getState().form1.activeSectionHeadCode || 'FEE_DETAILS';
      if (targetHeadCode) {
        await dispatch(
          fetchForm1SectionDetails({
            appId: resolvedId,
            headCode: targetHeadCode,
          })
        );
      }

      dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

      return {
        message: response.data?.message || 'Fee detail removed successfully.',
        psFeeDetailId: payload.psFeeDetailId,
      };
    } catch (err) {
      return rejectWithValue(
        extractErrorMessage(err, 'Failed to remove fee detail')
      );
    }
  }
);

const initialLoadingByKey: Record<Form1MasterKey, boolean> = {
  applicationTypes: false,
  schoolStages: false,
  grantAuthorities: false,
  schoolTypes: false,
  affiliatingBoards: false,
  areaTypes: false,
  moiList: false,
  schoolResidentialDays: false,
  classRanges: false,
  extendedYesNo: false,
  ownerTypes: false,
  provisionLaboratory: false,
  form1Heads: false,
};

const initialState: Form1State = {
  applicationTypes: [],
  schoolStages: [],
  grantAuthorities: [],
  schoolTypes: [],
  affiliatingBoards: [],
  areaTypes: [],
  moiList: [],
  schoolResidentialDays: [],
  classRanges: [],
  extendedYesNo: [],
  ownerTypes: [],
  provisionLaboratory: [],
  form1Heads: null,

  loadingByKey: { ...initialLoadingByKey },
  loading: false,
  error: null,

  savingGeneralDetails: false,
  saveGeneralDetailsError: null,
  saveGeneralDetailsSuccess: null,
  savedAppId: DEFAULT_FALLBACK_APP_ID,

  savingManagingCommittee: false,
  saveManagingCommitteeError: null,
  saveManagingCommitteeSuccess: null,

  savingLandDetails: false,
  saveLandDetailsError: null,
  saveLandDetailsSuccess: null,

  committeeMembers: [],
  loadingCommitteeMembers: false,
  committeeMembersError: null,
  savingCommitteeMember: false,
  removingCommitteeMemberId: null,
  committeeMemberActionError: null,
  committeeMemberActionSuccess: null,

  savingBuildingDetails: false,
  saveBuildingDetailsError: null,
  saveBuildingDetailsSuccess: null,

  classRooms: [],
  savingClassRoom: false,
  removingClassRoomId: null,
  classRoomActionError: null,
  classRoomActionSuccess: null,

  savingStaffStatement: false,
  staffStatementError: null,

  staffDetails: [],
  savingStaffDetail: false,
  removingStaffDetailId: null,
  staffDetailActionError: null,
  staffDetailActionSuccess: null,

  savingFeeStructure: false,
  saveFeeStructureError: null,
  saveFeeStructureSuccess: null,

  feeDetails: [],
  savingFeeDetail: false,
  removingFeeDetailId: null,
  feeDetailActionError: null,
  feeDetailActionSuccess: null,

  activeSectionHeadCode: null,
  activeSectionDetails: null,
  loadingSectionDetails: false,
  sectionDetailsError: null,
};

const form1Slice = createSlice({
  name: 'form1',
  initialState,
  reducers: {
    setSingleMasterData: <K extends Form1MasterKey>(
      state: Form1State,
      action: PayloadAction<SetSingleMasterPayload<K>>
    ) => {
      const { key, data } = action.payload;
      (state[key] as Form1MasterData[typeof key]) = data;
    },
    setKeysLoading: (
      state,
      action: PayloadAction<{ keys: Form1MasterKey[]; isLoading: boolean }>
    ) => {
      const { keys, isLoading } = action.payload;
      keys.forEach((key) => {
        state.loadingByKey[key] = isLoading;
      });
    },
    setSavedAppId: (state, action: PayloadAction<number | null>) => {
      if (action.payload && action.payload > 0) {
        state.savedAppId = action.payload;
      } else if (action.payload === null) {
        state.savedAppId = DEFAULT_FALLBACK_APP_ID;
      }
    },
    clearActiveSectionDetails: (state) => {
      state.activeSectionHeadCode = null;
      state.activeSectionDetails = null;
      state.sectionDetailsError = null;
      state.loadingSectionDetails = false;
    },
    clearForm1Error: (state) => {
      state.error = null;
    },
    resetSaveGeneralDetailsStatus: (state) => {
      state.saveGeneralDetailsError = null;
      state.saveGeneralDetailsSuccess = null;
    },
    resetSaveManagingCommitteeStatus: (state) => {
      state.saveManagingCommitteeError = null;
      state.saveManagingCommitteeSuccess = null;
    },
    resetSaveLandDetailsStatus: (state) => {
      state.saveLandDetailsError = null;
      state.saveLandDetailsSuccess = null;
    },
    resetCommitteeMemberStatus: (state) => {
      state.committeeMemberActionError = null;
      state.committeeMemberActionSuccess = null;
      state.committeeMembersError = null;
    },
    resetSaveBuildingDetailsStatus: (state) => {
      state.saveBuildingDetailsError = null;
      state.saveBuildingDetailsSuccess = null;
    },
    resetClassRoomActionStatus: (state) => {
      state.classRoomActionError = null;
      state.classRoomActionSuccess = null;
    },
    resetStaffDetailActionStatus: (state) => {
      state.staffDetailActionError = null;
      state.staffDetailActionSuccess = null;
    },
    resetSaveFeeStructureStatus: (state) => {
      state.saveFeeStructureError = null;
      state.saveFeeStructureSuccess = null;
    },
    resetFeeDetailActionStatus: (state) => {
      state.feeDetailActionError = null;
      state.feeDetailActionSuccess = null;
    },
    resetForm1State: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchForm1Master.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchForm1Master.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchForm1Master.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Failed to load Form 1 master data';
      })

      .addCase(fetchForm1SectionDetails.pending, (state, action) => {
        state.loadingSectionDetails = true;
        state.sectionDetailsError = null;
        state.activeSectionHeadCode = action.meta.arg.headCode;
        state.activeSectionDetails = null;
      })
      .addCase(fetchForm1SectionDetails.fulfilled, (state, action) => {
        state.loadingSectionDetails = false;
        state.activeSectionHeadCode = action.payload.headCode;
        state.activeSectionDetails = action.payload.data;

        if (action.payload.extractedAppId > 0) {
          state.savedAppId = action.payload.extractedAppId;
        }

        const rawSec = action.payload.data;
        const fallbackId = state.savedAppId || DEFAULT_FALLBACK_APP_ID;
        const headLower = action.payload.headCode.toLowerCase();

        // Parse ClassRoomList when section details arrive
        let rawRoomList: unknown[] = [];
        if (Array.isArray(rawSec)) {
          rawRoomList = rawSec;
        } else if (rawSec && typeof rawSec === 'object') {
          const obj = rawSec as Record<string, unknown>;
          const candidate =
            obj.ClassRoomList ??
            obj.classRoomList ??
            obj.classRooms ??
            obj.ClassRooms ??
            obj.list ??
            obj.data;

          if (typeof candidate === 'string' && candidate.trim().length > 0) {
            try {
              const parsed = JSON.parse(candidate);
              if (Array.isArray(parsed)) {
                rawRoomList = parsed;
              }
            } catch {
              rawRoomList = [];
            }
          } else if (Array.isArray(candidate)) {
            rawRoomList = candidate;
          }
        }

        if (rawRoomList.length > 0 || headLower.includes('class')) {
          state.classRooms = rawRoomList
            .map((r) => normalizeClassRoomItem(r, fallbackId))
            .filter((r): r is ClassRoomItem => r !== null);
        }

        // Parse StaffDetails list when Staff Details section arrives
        let rawStaffList: unknown[] = [];
        if (Array.isArray(rawSec)) {
          rawStaffList = rawSec;
        } else if (rawSec && typeof rawSec === 'object') {
          const obj = rawSec as Record<string, unknown>;
          const staffCandidate =
            obj.StaffDetailsList ??
            obj.staffDetailsList ??
            obj.StaffStatementList ??
            obj.staffStatementList ??
            obj.StaffList ??
            obj.staffList ??
            obj.staffDetails ??
            obj.StaffDetails ??
            obj.list ??
            obj.data;

          if (
            typeof staffCandidate === 'string' &&
            staffCandidate.trim().length > 0
          ) {
            try {
              const parsed = JSON.parse(staffCandidate);
              if (Array.isArray(parsed)) {
                rawStaffList = parsed;
              }
            } catch {
              rawStaffList = [];
            }
          } else if (Array.isArray(staffCandidate)) {
            rawStaffList = staffCandidate;
          } else {
            const actualRaw =
              obj.actualStaff ?? obj.ActualStaff ?? obj.actualStaffList;
            const proposedRaw =
              obj.proposedStaff ?? obj.ProposedStaff ?? obj.proposedStaffList;
            const combined: unknown[] = [];
            if (Array.isArray(actualRaw)) {
              actualRaw.forEach((item) => {
                if (item && typeof item === 'object') {
                  combined.push({ staffType: 1, ...(item as object) });
                }
              });
            }
            if (Array.isArray(proposedRaw)) {
              proposedRaw.forEach((item) => {
                if (item && typeof item === 'object') {
                  combined.push({ staffType: 2, ...(item as object) });
                }
              });
            }
            if (combined.length > 0) {
              rawStaffList = combined;
            }
          }
        }

        if (headLower.includes('staff') && !headLower.includes('statement')) {
          state.staffDetails = rawStaffList
            .map((s) => normalizeStaffDetailItem(s, fallbackId))
            .filter((s): s is StaffDetailItem => s !== null);
        }
        let rawFeeList: unknown[] = [];
        if (Array.isArray(rawSec)) {
          rawFeeList = rawSec;
        } else if (rawSec && typeof rawSec === 'object') {
          const obj = rawSec as Record<string, unknown>;
          const feeCandidate =
            obj.FeeDetailsList ??
            obj.feeDetailsList ??
            obj.FeeDetailList ??
            obj.feeDetailList ??
            obj.FeeList ??
            obj.feeList ??
            obj.feeDetails ??
            obj.FeeDetails ??
            obj.list ??
            obj.data;

          if (
            typeof feeCandidate === 'string' &&
            feeCandidate.trim().length > 0
          ) {
            try {
              const parsed = JSON.parse(feeCandidate);
              if (Array.isArray(parsed)) {
                rawFeeList = parsed;
              }
            } catch {
              rawFeeList = [];
            }
          } else if (Array.isArray(feeCandidate)) {
            rawFeeList = feeCandidate;
          }
        }

        if (rawFeeList.length > 0 || headLower.includes('fee')) {
          state.feeDetails = rawFeeList
            .map((f) => normalizeFeeDetailItem(f, fallbackId))
            .filter((f): f is FeeDetailItem => f !== null);
        }
      })
      .addCase(fetchForm1SectionDetails.rejected, (state, action) => {
        state.loadingSectionDetails = false;
        state.sectionDetailsError =
          action.payload || 'Failed to load section details';
      })

      .addCase(saveForm1GeneralDetails.pending, (state) => {
        state.savingGeneralDetails = true;
        state.saveGeneralDetailsError = null;
        state.saveGeneralDetailsSuccess = null;
      })
      .addCase(saveForm1GeneralDetails.fulfilled, (state, action) => {
        state.savingGeneralDetails = false;
        state.saveGeneralDetailsSuccess = action.payload.message;
        if (action.payload.appId > 0) {
          state.savedAppId = action.payload.appId;
        }
      })
      .addCase(saveForm1GeneralDetails.rejected, (state, action) => {
        state.savingGeneralDetails = false;
        state.saveGeneralDetailsError =
          action.payload || 'Failed to save General Details';
      })

      .addCase(saveForm1ManagingCommittee.pending, (state) => {
        state.savingManagingCommittee = true;
        state.saveManagingCommitteeError = null;
        state.saveManagingCommitteeSuccess = null;
      })
      .addCase(saveForm1ManagingCommittee.fulfilled, (state, action) => {
        state.savingManagingCommittee = false;
        state.saveManagingCommitteeSuccess = action.payload.message;
      })
      .addCase(saveForm1ManagingCommittee.rejected, (state, action) => {
        state.savingManagingCommittee = false;
        state.saveManagingCommitteeError =
          action.payload || 'Failed to save Managing Committee details';
      })

      .addCase(saveForm1LandDetails.pending, (state) => {
        state.savingLandDetails = true;
        state.saveLandDetailsError = null;
        state.saveLandDetailsSuccess = null;
      })
      .addCase(saveForm1LandDetails.fulfilled, (state, action) => {
        state.savingLandDetails = false;
        state.saveLandDetailsSuccess = action.payload.message;
      })
      .addCase(saveForm1LandDetails.rejected, (state, action) => {
        state.savingLandDetails = false;
        state.saveLandDetailsError =
          action.payload || 'Failed to save Land Details';
      })

      .addCase(fetchManagingCommitteeMembers.pending, (state) => {
        state.loadingCommitteeMembers = true;
        state.committeeMembersError = null;
      })
      .addCase(fetchManagingCommitteeMembers.fulfilled, (state, action) => {
        state.loadingCommitteeMembers = false;
        state.committeeMembers = action.payload;
      })
      .addCase(fetchManagingCommitteeMembers.rejected, (state, action) => {
        state.loadingCommitteeMembers = false;
        state.committeeMembersError =
          action.payload || 'Failed to load committee members';
      })

      .addCase(saveManagingCommitteeMember.pending, (state) => {
        state.savingCommitteeMember = true;
        state.committeeMemberActionError = null;
        state.committeeMemberActionSuccess = null;
      })
      .addCase(saveManagingCommitteeMember.fulfilled, (state, action) => {
        state.savingCommitteeMember = false;
        state.committeeMemberActionSuccess = action.payload.message;
      })
      .addCase(saveManagingCommitteeMember.rejected, (state, action) => {
        state.savingCommitteeMember = false;
        state.committeeMemberActionError =
          action.payload || 'Failed to add committee member';
      })

      .addCase(removeManagingCommitteeMember.pending, (state, action) => {
        state.removingCommitteeMemberId = action.meta.arg.psMgmtCommListId;
        state.committeeMemberActionError = null;
        state.committeeMemberActionSuccess = null;
      })
      .addCase(removeManagingCommitteeMember.fulfilled, (state, action) => {
        state.removingCommitteeMemberId = null;
        state.committeeMemberActionSuccess = action.payload.message;
        state.committeeMembers = state.committeeMembers.filter(
          (m) => m.psMgmtCommListId !== action.payload.psMgmtCommListId
        );
      })
      .addCase(removeManagingCommitteeMember.rejected, (state, action) => {
        state.removingCommitteeMemberId = null;
        state.committeeMemberActionError =
          action.payload || 'Failed to remove committee member';
      })

      .addCase(saveForm1BuildingDetails.pending, (state) => {
        state.savingBuildingDetails = true;
        state.saveBuildingDetailsError = null;
        state.saveBuildingDetailsSuccess = null;
      })
      .addCase(saveForm1BuildingDetails.fulfilled, (state, action) => {
        state.savingBuildingDetails = false;
        state.saveBuildingDetailsSuccess = action.payload.message;
      })
      .addCase(saveForm1BuildingDetails.rejected, (state, action) => {
        state.savingBuildingDetails = false;
        state.saveBuildingDetailsError =
          action.payload || 'Failed to save Building Details';
      })

      .addCase(saveForm1ClassRoomDetails.pending, (state) => {
        state.savingClassRoom = true;
        state.classRoomActionError = null;
        state.classRoomActionSuccess = null;
      })
      .addCase(saveForm1ClassRoomDetails.fulfilled, (state, action) => {
        state.savingClassRoom = false;
        state.classRoomActionSuccess = action.payload.message;
      })
      .addCase(saveForm1ClassRoomDetails.rejected, (state, action) => {
        state.savingClassRoom = false;
        state.classRoomActionError =
          action.payload || 'Failed to add classroom details';
      })

      .addCase(removeForm1ClassRoomDetails.pending, (state, action) => {
        state.removingClassRoomId = action.meta.arg.payload.psClassRoomId;
        state.classRoomActionError = null;
        state.classRoomActionSuccess = null;
      })
      .addCase(removeForm1ClassRoomDetails.fulfilled, (state, action) => {
        state.removingClassRoomId = null;
        state.classRoomActionSuccess = action.payload.message;
        state.classRooms = state.classRooms.filter(
          (item) => item.psClassRoomId !== action.payload.psClassRoomId
        );
      })
      .addCase(removeForm1ClassRoomDetails.rejected, (state, action) => {
        state.removingClassRoomId = null;
        state.classRoomActionError =
          action.payload || 'Failed to remove classroom details';
      })

      .addCase(saveForm1StaffStatement.pending, (state) => {
        state.savingStaffStatement = true;
        state.staffStatementError = null;
      })
      .addCase(saveForm1StaffStatement.fulfilled, (state) => {
        state.savingStaffStatement = false;
      })
      .addCase(saveForm1StaffStatement.rejected, (state, action) => {
        state.savingStaffStatement = false;
        state.staffStatementError =
          action.payload ?? 'Failed to save staff statement.';
      })

      .addCase(saveForm1StaffDetails.pending, (state) => {
        state.savingStaffDetail = true;
        state.staffDetailActionError = null;
        state.staffDetailActionSuccess = null;
      })
      .addCase(saveForm1StaffDetails.fulfilled, (state, action) => {
        state.savingStaffDetail = false;
        state.staffDetailActionSuccess = action.payload.message;
      })
      .addCase(saveForm1StaffDetails.rejected, (state, action) => {
        state.savingStaffDetail = false;
        state.staffDetailActionError =
          action.payload || 'Failed to save staff details';
      })

      .addCase(removeForm1StaffDetail.pending, (state, action) => {
        state.removingStaffDetailId =
          action.meta.arg.payload.psStaffStatementId;
        state.staffDetailActionError = null;
        state.staffDetailActionSuccess = null;
      })
      .addCase(removeForm1StaffDetail.fulfilled, (state, action) => {
        state.removingStaffDetailId = null;
        state.staffDetailActionSuccess = action.payload.message;
        state.staffDetails = state.staffDetails.filter(
          (item) =>
            item.psStaffStatementId !== action.payload.psStaffStatementId
        );
      })
      .addCase(removeForm1StaffDetail.rejected, (state, action) => {
        state.removingStaffDetailId = null;
        state.staffDetailActionError =
          action.payload || 'Failed to remove staff detail';
      })

      .addCase(saveForm1FeeStructure.pending, (state) => {
        state.savingFeeStructure = true;
        state.saveFeeStructureError = null;
        state.saveFeeStructureSuccess = null;
      })
      .addCase(saveForm1FeeStructure.fulfilled, (state, action) => {
        state.savingFeeStructure = false;
        state.saveFeeStructureSuccess = action.payload.message;
      })
      .addCase(saveForm1FeeStructure.rejected, (state, action) => {
        state.savingFeeStructure = false;
        state.saveFeeStructureError =
          action.payload || 'Failed to save Fee Structure';
      })

      .addCase(saveForm1FeeDetail.pending, (state) => {
        state.savingFeeDetail = true;
        state.feeDetailActionError = null;
        state.feeDetailActionSuccess = null;
      })
      .addCase(saveForm1FeeDetail.fulfilled, (state, action) => {
        state.savingFeeDetail = false;
        state.feeDetailActionSuccess = action.payload.message;
      })
      .addCase(saveForm1FeeDetail.rejected, (state, action) => {
        state.savingFeeDetail = false;
        state.feeDetailActionError =
          action.payload || 'Failed to save fee detail';
      })

      .addCase(removeForm1FeeDetail.pending, (state, action) => {
        state.removingFeeDetailId = action.meta.arg.payload.psFeeDetailId;
        state.feeDetailActionError = null;
        state.feeDetailActionSuccess = null;
      })
      .addCase(removeForm1FeeDetail.fulfilled, (state, action) => {
        state.removingFeeDetailId = null;
        state.feeDetailActionSuccess = action.payload.message;
        state.feeDetails = state.feeDetails.filter(
          (item) => item.psFeeDetailId !== action.payload.psFeeDetailId
        );
      })
      .addCase(removeForm1FeeDetail.rejected, (state, action) => {
        state.removingFeeDetailId = null;
        state.feeDetailActionError =
          action.payload || 'Failed to remove fee detail';
      });
  },
});

export const {
  setSingleMasterData,
  setKeysLoading,
  setSavedAppId,
  clearActiveSectionDetails,
  clearForm1Error,
  resetSaveGeneralDetailsStatus,
  resetSaveManagingCommitteeStatus,
  resetSaveLandDetailsStatus,
  resetCommitteeMemberStatus,
  resetSaveBuildingDetailsStatus,
  resetClassRoomActionStatus,
  resetStaffDetailActionStatus,
  resetSaveFeeStructureStatus,
  resetFeeDetailActionStatus,
  resetForm1State,
} = form1Slice.actions;

export default form1Slice.reducer;
