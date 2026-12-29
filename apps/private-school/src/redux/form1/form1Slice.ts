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

    if (typeof arg === 'string') {
      targetKeys = [arg];
    } else if (Array.isArray(arg)) {
      targetKeys = arg;
    } else if (arg && typeof arg === 'object') {
      forceRefresh = Boolean(arg.forceRefresh);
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
          const response = await apiInstance.get<GenericApiResponse<unknown>>(
            endpoint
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

            // Sync savedAppId from form1Heads sideBarHeads; fallback to 26464 if missing
            const headWithAppId = sideBarHeads.find(
              (h) => h.appId !== null && Number(h.appId) > 0
            );
            if (headWithAppId) {
              dispatch(setSavedAppId(Number(headWithAppId.appId)));
            } else {
              dispatch(setSavedAppId(DEFAULT_FALLBACK_APP_ID));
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

// GET /Form1/GetForm1SectionDetails?AppId=26464&headCode=XYZ
export const fetchForm1SectionDetails = createAsyncThunk<
  { headCode: string; data: unknown },
  FetchSectionDetailsParams,
  { rejectValue: string }
>(
  'form1/fetchForm1SectionDetails',
  async ({ appId, headCode }, { rejectWithValue }) => {
    const resolvedId = appId && appId > 0 ? appId : DEFAULT_FALLBACK_APP_ID;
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

      return {
        headCode,
        data: response.data?.response ?? null,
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
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const response = await apiInstance.post<
        GenericApiResponse<{ appId?: number; id?: number } | number | null>
      >('/Form1/SaveGeneralDetails', payload);

      if (response.data?.status === false) {
        return rejectWithValue(
          response.data?.message || 'Failed to save General Details'
        );
      }

      const resData = response.data?.response;
      let extractedId = 0;

      if (typeof resData === 'number') {
        extractedId = resData;
      } else if (
        typeof resData === 'string' &&
        !Number.isNaN(Number(resData))
      ) {
        extractedId = Number(resData);
      } else if (typeof resData === 'object' && resData !== null) {
        extractedId = Number(resData.appId ?? resData.id ?? 0);
      }

      const finalAppId =
        extractedId > 0
          ? extractedId
          : payload.appId > 0
          ? payload.appId
          : DEFAULT_FALLBACK_APP_ID;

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
  async (payload, { dispatch, rejectWithValue }) => {
    const finalPayload: SaveManagingCommitteePayload = {
      ...payload,
      appId:
        payload.appId && payload.appId > 0
          ? payload.appId
          : DEFAULT_FALLBACK_APP_ID,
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

// POST /Form1/SaveLandDetails
export const saveForm1LandDetails = createAsyncThunk<
  { message: string },
  SaveLandDetailsPayload,
  {
    state: { form1: Form1State };
    dispatch: ThunkDispatch<{ form1: Form1State }, unknown, UnknownAction>;
    rejectValue: string;
  }
>('form1/saveLandDetails', async (payload, { dispatch, rejectWithValue }) => {
  const finalPayload: SaveLandDetailsPayload = {
    ...payload,
    appId:
      payload.appId && payload.appId > 0
        ? payload.appId
        : DEFAULT_FALLBACK_APP_ID,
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

    dispatch(fetchForm1Master({ keys: 'form1Heads', forceRefresh: true }));

    return {
      message: response.data?.message || 'Land Details saved successfully.',
    };
  } catch (err) {
    return rejectWithValue(
      extractErrorMessage(err, 'Failed to save Land Details')
    );
  }
});

// GET /Form1/GetManagingCommitteeMembers?AppId=26464
export const fetchManagingCommitteeMembers = createAsyncThunk<
  ManagingCommitteeMemberItem[],
  number | void,
  { rejectValue: string }
>(
  'form1/fetchManagingCommitteeMembers',
  async (appIdArg, { rejectWithValue }) => {
    const resolvedId =
      typeof appIdArg === 'number' && appIdArg > 0
        ? appIdArg
        : DEFAULT_FALLBACK_APP_ID;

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

// POST /Form1/SaveManagingCommitteeMember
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
  async (payload, { dispatch, rejectWithValue }) => {
    const resolvedId =
      payload.appId && payload.appId > 0
        ? payload.appId
        : DEFAULT_FALLBACK_APP_ID;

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

// POST /Form1/RemoveManagingCommitteeMember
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
  async (payload, { dispatch, rejectWithValue }) => {
    const resolvedId =
      payload.appId && payload.appId > 0
        ? payload.appId
        : DEFAULT_FALLBACK_APP_ID;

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
      state.savedAppId =
        action.payload && action.payload > 0
          ? action.payload
          : DEFAULT_FALLBACK_APP_ID;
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
    resetForm1State: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      // Fetch Master Data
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

      // Fetch Active Tab Section Details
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
      })
      .addCase(fetchForm1SectionDetails.rejected, (state, action) => {
        state.loadingSectionDetails = false;
        state.sectionDetailsError =
          action.payload || 'Failed to load section details';
      })

      // Save General Details
      .addCase(saveForm1GeneralDetails.pending, (state) => {
        state.savingGeneralDetails = true;
        state.saveGeneralDetailsError = null;
        state.saveGeneralDetailsSuccess = null;
      })
      .addCase(saveForm1GeneralDetails.fulfilled, (state, action) => {
        state.savingGeneralDetails = false;
        state.saveGeneralDetailsSuccess = action.payload.message;
        state.savedAppId = action.payload.appId;
      })
      .addCase(saveForm1GeneralDetails.rejected, (state, action) => {
        state.savingGeneralDetails = false;
        state.saveGeneralDetailsError =
          action.payload || 'Failed to save General Details';
      })

      // Save Managing Committee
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

      // Save Land Details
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

      // Fetch Managing Committee Members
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

      // Save Managing Committee Member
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

      // Remove Managing Committee Member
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
  resetForm1State,
} = form1Slice.actions;

export default form1Slice.reducer;
