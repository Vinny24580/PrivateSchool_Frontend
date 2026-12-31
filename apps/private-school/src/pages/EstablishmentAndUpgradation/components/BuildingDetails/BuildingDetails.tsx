import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Alert,
  Checkbox,
  Divider,
  Group,
  Loader,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import './BuildingDetails.css';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { otherRooms, yesNoOptions } from '../../data/options';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1SectionDetails,
  resetSaveBuildingDetailsStatus,
  saveForm1BuildingDetails,
} from '../../../../redux/form1/form1Slice';
import {
  BuildingOtherRoomPayload,
  SaveBuildingDetailsPayload,
} from '../../../../redux/form1/form1Types';

/* Hint text goes below the input (default Mantine order puts it above) */
const hintBelow: ('label' | 'input' | 'description' | 'error')[] = [
  'label',
  'input',
  'description',
  'error',
];

/* Dimension columns of the "other rooms" table */
const dimensions = ['Length', 'Breadth', 'Height'] as const;

/* Red asterisk used in table headers */
function Star() {
  return (
    <Text component="span" c="red">
      *
    </Text>
  );
}

interface RoomRowState {
  roomType: string;
  lentered: 'Yes' | 'No';
  length: string;
  breadth: string;
  height: string;
}

export interface BuildingDetailsRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

interface BuildingDetailsProps {
  appId?: number;
  headCode?: string;
}

const pickVal = (obj: Record<string, unknown>, ...keys: string[]): unknown => {
  for (const k of keys) {
    if (k in obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  const lowerMap = new Map<string, unknown>();
  Object.entries(obj).forEach(([k, v]) =>
    lowerMap.set(k.trim().toLowerCase(), v)
  );
  for (const k of keys) {
    const val = lowerMap.get(k.trim().toLowerCase());
    if (val !== undefined && val !== null) return val;
  }
  return undefined;
};

const createInitialRoomRows = (): RoomRowState[] =>
  otherRooms.map((room) => ({
    roomType: room,
    lentered: 'No',
    length: '',
    breadth: '',
    height: '',
  }));

// Normalize room names so minor punctuation/casing differences still match (e.g., "Office of Head" vs "Office of the Head")
const normalizeRoomName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/ (of|the|room|rooms) /g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();

// Helper: keep strictly numeric IDs only (ignores any legacy text values like "Physics" or "Chemistry")
const extractNumericIds = (values: string[]): string[] => {
  const uniqueIds = new Set<string>();
  values.forEach((v) => {
    const trimmed = String(v).trim();
    if (/^\d+$/.test(trimmed)) {
      uniqueIds.add(trimmed);
    }
  });
  return Array.from(uniqueIds).sort((a, b) => Number(a) - Number(b));
};

/* Step 5 of Form-I: Building Details */
export const BuildingDetails = forwardRef<
  BuildingDetailsRef,
  BuildingDetailsProps
>(function BuildingDetails({ appId, headCode = 'BUILDING_DETAILS' }, ref) {
  const dispatch = useAppDispatch();
  const alertRef = useRef<HTMLDivElement | null>(null);

  const {
    savedAppId,
    provisionLaboratory,
    activeSectionDetails,
    activeSectionHeadCode,
    loadingSectionDetails,
    saveBuildingDetailsError,
    saveBuildingDetailsSuccess,
    form1Heads,
  } = useAppSelector((state) => state.form1);

  const [localSuccessMsg, setLocalSuccessMsg] = useState<string | null>(null);
  const [localErrorMsg, setLocalErrorMsg] = useState<string | null>(null);

  const laboratoryOptions = useMemo(() => {
    if (!Array.isArray(provisionLaboratory)) return [];
    return provisionLaboratory
      .map((item) => {
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>;
          const rawId = pickVal(obj, 'id', 'Id', 'ID', 'value');
          const rawName = pickVal(obj, 'name', 'Name', 'label', 'title');
          const idStr = rawId !== undefined ? String(rawId).trim() : '';
          if (/^\d+$/.test(idStr) && rawName !== undefined) {
            return {
              value: idStr,
              label: String(rawName).trim(),
            };
          }
        }
        return null;
      })
      .filter((opt): opt is { value: string; label: string } => opt !== null);
  }, [provisionLaboratory]);

  const activeAppId =
    appId && appId > 0
      ? appId
      : savedAppId && savedAppId > 0
      ? savedAppId
      : DEFAULT_FALLBACK_APP_ID;

  const resolvedHeadCode =
    headCode ||
    form1Heads?.sideBarHeads?.find(
      (h) =>
        h.headCode?.toLowerCase().includes('building') ||
        h.headTitle?.toLowerCase().includes('building')
    )?.headCode ||
    'BUILDING_DETAILS';

  // Section A: Proposed Plan
  const [isPlanAttached, setIsPlanAttached] = useState<'Yes' | 'No'>('No');
  const [coveredArea, setCoveredArea] = useState<number | string>(0);
  const [groundCoverage, setGroundCoverage] = useState<number | string>(0);
  const [totalCoveredArea, setTotalCoveredArea] = useState<number | string>(0);
  const [coveredPercentage, setCoveredPercentage] = useState<number | string>(
    0
  );
  const [far, setFar] = useState<string>('');

  // Section B: Room Details
  const [totalRooms, setTotalRooms] = useState<number | string>(0);
  const [noOfClassRooms, setNoOfClassRooms] = useState<number | string>(0);
  const [roomRows, setRoomRows] = useState<RoomRowState[]>(
    createInitialRoomRows
  );

  // Section C: Verandah
  const [sizeNewSchool, setSizeNewSchool] = useState<string>('');
  const [sizeExistingSchool, setSizeExistingSchool] = useState<string>('');

  // Section D: Stairs
  const [isStairsNewSchool, setIsStairsNewSchool] = useState<'Yes' | 'No'>(
    'No'
  );
  const [stairSizeNewSchool, setStairSizeNewSchool] = useState<string>('');
  const [isStairsExistingSchool, setIsStairsExistingSchool] = useState<
    'Yes' | 'No'
  >('No');
  const [stairSizeExistingSchool, setStairSizeExistingSchool] =
    useState<string>('');

  // Section E: Ramp
  const [isRampNewSchool, setIsRampNewSchool] = useState<'Yes' | 'No'>('No');
  const [rampSizeNewSchool, setRampSizeNewSchool] = useState<string>('');
  const [isRampExistingSchool, setIsRampExistingSchool] = useState<
    'Yes' | 'No'
  >('No');
  const [rampSizeExistingSchool, setRampSizeExistingSchool] =
    useState<string>('');

  // Section F: Laboratory (stores strictly numeric IDs as strings, e.g. ['1', '2', '3'])
  const [selectedLabs, setSelectedLabs] = useState<string[]>([]);

  // Section G: Drinking Water & Sanitation
  const [isDirinkingWaterFacility, setIsDirinkingWaterFacility] = useState<
    'Yes' | 'No'
  >('No');
  const [modeOfSupply, setModeOfSupply] = useState<string>('');
  const [isSeparateToilets, setIsSeparateToilets] = useState<'Yes' | 'No'>(
    'No'
  );
  const [noOfToiletsGirls, setNoOfToiletsGirls] = useState<number | string>(0);
  const [noOfToiletsBoys, setNoOfToiletsBoys] = useState<number | string>(0);

  // Section H: Library
  const [isLibraryProvision, setIsLibraryProvision] = useState<'Yes' | 'No'>(
    'No'
  );
  const [noOfBooks, setNoOfBooks] = useState<number | string>(0);

  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Scroll alert banner into view whenever a message is displayed
  useEffect(() => {
    if (
      localSuccessMsg ||
      localErrorMsg ||
      saveBuildingDetailsSuccess ||
      saveBuildingDetailsError
    ) {
      requestAnimationFrame(() => {
        alertRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      });
    }
  }, [localSuccessMsg, localErrorMsg, saveBuildingDetailsSuccess, saveBuildingDetailsError]);

  // Helper to clear specific field error(s) immediately on user input
  const clearFieldErrors = (...keys: string[]) => {
    setErrors((prev) => {
      let hasChange = false;
      const next = { ...prev };
      for (const k of keys) {
        if (k in next) {
          delete next[k];
          hasChange = true;
        }
      }
      return hasChange ? next : prev;
    });
  };

  // Auto-fetch section details if not already fetched by parent
  useEffect(() => {
    dispatch(resetSaveBuildingDetailsStatus());
    setLocalSuccessMsg(null);
    setLocalErrorMsg(null);
    if (
      activeAppId > 0 &&
      resolvedHeadCode &&
      activeSectionHeadCode !== resolvedHeadCode
    ) {
      dispatch(
        fetchForm1SectionDetails({
          appId: activeAppId,
          headCode: resolvedHeadCode,
        })
      );
    }
  }, [dispatch, activeAppId, resolvedHeadCode, activeSectionHeadCode]);

  // Populate form when section details arrive
  useEffect(() => {
    if (!activeSectionDetails) {
      return;
    }

    const isMatchingHead =
      !activeSectionHeadCode ||
      activeSectionHeadCode.trim().toLowerCase() ===
        resolvedHeadCode.trim().toLowerCase() ||
      activeSectionHeadCode.toLowerCase().includes('build');

    if (!isMatchingHead) {
      return;
    }

    const unwrapped = Array.isArray(activeSectionDetails)
      ? activeSectionDetails[0]
      : (activeSectionDetails as Record<string, unknown>)?.response ??
        (activeSectionDetails as Record<string, unknown>)?.data ??
        activeSectionDetails;

    if (!unwrapped || typeof unwrapped !== 'object') return;
    const data = unwrapped as Record<string, unknown>;

    const planAttachedVal = pickVal(data, 'isPlanAttached', 'IsPlanAttached');
    if (planAttachedVal !== undefined) {
      setIsPlanAttached(
        planAttachedVal === true ||
          planAttachedVal === 1 ||
          String(planAttachedVal).toLowerCase() === 'yes' ||
          String(planAttachedVal).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }

    const covArea = pickVal(data, 'coveredArea', 'CoveredArea');
    if (covArea !== undefined) setCoveredArea(Number(covArea) || 0);

    const grdCov = pickVal(data, 'groundCoverage', 'GroundCoverage');
    if (grdCov !== undefined) setGroundCoverage(Number(grdCov) || 0);

    const totCov = pickVal(data, 'totalCoveredArea', 'TotalCoveredArea');
    if (totCov !== undefined) setTotalCoveredArea(Number(totCov) || 0);

    const covPct = pickVal(data, 'coveredPercentage', 'CoveredPercentage');
    if (covPct !== undefined) setCoveredPercentage(Number(covPct) || 0);

    const farVal = pickVal(data, 'far', 'Far', 'FAR');
    if (farVal !== undefined) setFar(String(farVal));

    const totRooms = pickVal(data, 'totalRooms', 'TotalRooms');
    if (totRooms !== undefined) setTotalRooms(Number(totRooms) || 0);

    const classRooms = pickVal(data, 'noOfClassRooms', 'NoOfClassRooms');
    if (classRooms !== undefined) setNoOfClassRooms(Number(classRooms) || 0);

    // Section C: Verandah (explicitly reads SizeNewSchool & SizeExistingSchool)
    const szNew = pickVal(data, 'sizeNewSchool', 'SizeNewSchool');
    if (szNew !== undefined && szNew !== null) {
      setSizeNewSchool(String(szNew));
    }

    const szEx = pickVal(data, 'sizeExistingSchool', 'SizeExistingSchool');
    if (szEx !== undefined && szEx !== null) {
      setSizeExistingSchool(String(szEx));
    }

    const stNew = pickVal(data, 'isStairsNewSchool', 'IsStairsNewSchool');
    if (stNew !== undefined) {
      setIsStairsNewSchool(
        stNew === true ||
          stNew === 1 ||
          String(stNew).toLowerCase() === 'yes' ||
          String(stNew).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }
    const stSzNew = pickVal(data, 'stairSizeNewSchool', 'StairSizeNewSchool');
    if (stSzNew !== undefined && stSzNew !== null) {
      setStairSizeNewSchool(String(stSzNew));
    }

    const stEx = pickVal(
      data,
      'isStairsExistingSchool',
      'IsStairsExistingSchool'
    );
    if (stEx !== undefined) {
      setIsStairsExistingSchool(
        stEx === true ||
          stEx === 1 ||
          String(stEx).toLowerCase() === 'yes' ||
          String(stEx).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }
    const stSzEx = pickVal(
      data,
      'stairSizeExistingSchool',
      'StairSizeExistingSchool'
    );
    if (stSzEx !== undefined && stSzEx !== null) {
      setStairSizeExistingSchool(String(stSzEx));
    }

    const rmNew = pickVal(data, 'isRampNewSchool', 'IsRampNewSchool');
    if (rmNew !== undefined) {
      setIsRampNewSchool(
        rmNew === true ||
          rmNew === 1 ||
          String(rmNew).toLowerCase() === 'yes' ||
          String(rmNew).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }
    const rmSzNew = pickVal(data, 'rampSizeNewSchool', 'RampSizeNewSchool');
    if (rmSzNew !== undefined && rmSzNew !== null) {
      setRampSizeNewSchool(String(rmSzNew));
    }

    const rmEx = pickVal(data, 'isRampExistingSchool', 'IsRampExistingSchool');
    if (rmEx !== undefined) {
      setIsRampExistingSchool(
        rmEx === true ||
          rmEx === 1 ||
          String(rmEx).toLowerCase() === 'yes' ||
          String(rmEx).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }
    const rmSzEx = pickVal(
      data,
      'rampSizeExistingSchool',
      'RampSizeExistingSchool'
    );
    if (rmSzEx !== undefined && rmSzEx !== null) {
      setRampSizeExistingSchool(String(rmSzEx));
    }

    // Section F: Laboratory (strictly keep numeric IDs only; strip out any old text strings)
    const labVal = pickVal(
      data,
      'laboratory',
      'Laboratory',
      'provisionLaboratory',
      'ProvisionLaboratory'
    );
    if (typeof labVal === 'string' && labVal.trim().length > 0) {
      setSelectedLabs(extractNumericIds(labVal.split(',')));
    } else if (typeof labVal === 'number') {
      setSelectedLabs(extractNumericIds([String(labVal)]));
    } else if (Array.isArray(labVal)) {
      const rawTokens = labVal.map((item) => {
        if (item && typeof item === 'object') {
          const id = pickVal(
            item as Record<string, unknown>,
            'id',
            'Id',
            'ID',
            'value'
          );
          return id !== undefined ? String(id) : '';
        }
        return String(item);
      });
      setSelectedLabs(extractNumericIds(rawTokens));
    } else {
      setSelectedLabs([]);
    }

    const dwVal = pickVal(
      data,
      'isDirinkingWaterFacility',
      'isDrinkingWaterFacility',
      'IsDirinkingWaterFacility'
    );
    if (dwVal !== undefined) {
      setIsDirinkingWaterFacility(
        dwVal === true ||
          dwVal === 1 ||
          String(dwVal).toLowerCase() === 'yes' ||
          String(dwVal).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }
    const mosVal = pickVal(data, 'modeOfSupply', 'ModeOfSupply');
    if (mosVal !== undefined && mosVal !== null) {
      setModeOfSupply(String(mosVal));
    }

    const sepToilets = pickVal(data, 'isSeparateToilets', 'IsSeparateToilets');
    if (sepToilets !== undefined) {
      setIsSeparateToilets(
        sepToilets === true ||
          sepToilets === 1 ||
          String(sepToilets).toLowerCase() === 'yes' ||
          String(sepToilets).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }
    const girlsToilets = pickVal(data, 'noOfToiletsGirls', 'NoOfToiletsGirls');
    if (girlsToilets !== undefined)
      setNoOfToiletsGirls(Number(girlsToilets) || 0);

    const boysToilets = pickVal(data, 'noOfToiletsBoys', 'NoOfToiletsBoys');
    if (boysToilets !== undefined) setNoOfToiletsBoys(Number(boysToilets) || 0);

    const libProv = pickVal(data, 'isLibraryProvision', 'IsLibraryProvision');
    if (libProv !== undefined) {
      setIsLibraryProvision(
        libProv === true ||
          Number(libProv) === 1 ||
          String(libProv).toLowerCase() === 'yes' ||
          String(libProv).toLowerCase() === 'true'
          ? 'Yes'
          : 'No'
      );
    }
    const booksVal = pickVal(data, 'noOfBooks', 'NoOfBooks');
    if (booksVal !== undefined) setNoOfBooks(Number(booksVal) || 0);

    // Parse OtherRooms (API returns it either as a JSON string or as an Array)
    const rawOtherRooms = pickVal(data, 'otherRooms', 'OtherRooms');
    let parsedRooms: unknown[] = [];

    if (Array.isArray(rawOtherRooms)) {
      parsedRooms = rawOtherRooms;
    } else if (
      typeof rawOtherRooms === 'string' &&
      rawOtherRooms.trim().length > 0
    ) {
      try {
        const jsonParsed = JSON.parse(rawOtherRooms);
        if (Array.isArray(jsonParsed)) {
          parsedRooms = jsonParsed;
        }
      } catch (e) {
        console.error('Failed to parse OtherRooms JSON string:', e);
      }
    }

    if (parsedRooms.length > 0) {
      setRoomRows((prev) =>
        prev.map((defaultRow) => {
          const defaultLower = defaultRow.roomType.trim().toLowerCase();
          const defaultNorm = normalizeRoomName(defaultRow.roomType);

          const matched = parsedRooms.find((r) => {
            if (!r || typeof r !== 'object') return false;
            const rObj = r as Record<string, unknown>;
            const rType = String(
              pickVal(rObj, 'roomType', 'RoomType') ?? ''
            ).trim();
            if (!rType) return false;
            return (
              rType.toLowerCase() === defaultLower ||
              normalizeRoomName(rType) === defaultNorm
            );
          }) as Record<string, unknown> | undefined;

          if (!matched) return defaultRow;

          const lent = pickVal(matched, 'lentered', 'Lentered');
          const isLent =
            lent === true ||
            lent === 1 ||
            String(lent).toLowerCase() === 'yes' ||
            String(lent).toLowerCase() === 'true';

          const rawLen = pickVal(matched, 'length', 'Length');
          const rawBrd = pickVal(matched, 'breadth', 'Breadth');
          const rawHgt = pickVal(matched, 'height', 'Height');

          return {
            roomType: defaultRow.roomType,
            lentered: isLent ? 'Yes' : 'No',
            length:
              rawLen !== undefined && rawLen !== null && Number(rawLen) > 0
                ? String(Number(rawLen))
                : '',
            breadth:
              rawBrd !== undefined && rawBrd !== null && Number(rawBrd) > 0
                ? String(Number(rawBrd))
                : '',
            height:
              rawHgt !== undefined && rawHgt !== null && Number(rawHgt) > 0
                ? String(Number(rawHgt))
                : '',
          };
        })
      );
    }
    setErrors({});
  }, [activeSectionDetails, activeSectionHeadCode, resolvedHeadCode]);

  const updateRoomRow = (
    index: number,
    field: keyof RoomRowState,
    value: string
  ) => {
    setRoomRows((prev) =>
      prev.map((row, idx) => {
        if (idx !== index) return row;
        return { ...row, [field]: value };
      })
    );

    if (field === 'lentered' && value === 'No') {
      clearFieldErrors(
        `room_${index}_length`,
        `room_${index}_breadth`,
        `room_${index}_height`
      );
    } else if (
      (field === 'length' || field === 'breadth' || field === 'height') &&
      Number(value) > 0
    ) {
      clearFieldErrors(`room_${index}_${field}`);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!isPlanAttached) {
      newErrors.isPlanAttached =
        'Please select whether proposed plan is attached';
    }
    if (Number(coveredArea) <= 0) {
      newErrors.coveredArea = 'Covered area must be greater than 0';
    }
    if (Number(groundCoverage) <= 0) {
      newErrors.groundCoverage = 'Ground coverage must be greater than 0';
    }
    if (Number(totalCoveredArea) <= 0) {
      newErrors.totalCoveredArea = 'Total covered area must be greater than 0';
    }
    if (Number(coveredPercentage) <= 0 || Number(coveredPercentage) > 100) {
      newErrors.coveredPercentage =
        'Percentage of ground coverage must be between 1 and 100';
    }
    if (!far.trim()) {
      newErrors.far = 'FAR is required';
    }
    if (Number(totalRooms) <= 0) {
      newErrors.totalRooms = 'Total number of rooms must be greater than 0';
    }
    if (Number(noOfClassRooms) <= 0) {
      newErrors.noOfClassRooms = 'Number of classrooms must be greater than 0';
    }
    if (Number(noOfClassRooms) > Number(totalRooms)) {
      newErrors.noOfClassRooms =
        'Number of classrooms cannot exceed total rooms';
    }

    // Room type validation: If Lentered === 'Yes', Length, Breadth, and Height are mandatory
    roomRows.forEach((row, index) => {
      if (row.lentered === 'Yes') {
        if (!row.length || Number(row.length) <= 0) {
          newErrors[`room_${index}_length`] = 'Length is required';
        }
        if (!row.breadth || Number(row.breadth) <= 0) {
          newErrors[`room_${index}_breadth`] = 'Breadth is required';
        }
        if (!row.height || Number(row.height) <= 0) {
          newErrors[`room_${index}_height`] = 'Height is required';
        }
      }
    });

    // Stairs: If No, size is required
    if (isStairsNewSchool === 'No' && !stairSizeNewSchool.trim()) {
      newErrors.stairSizeNewSchool = 'Please enter stair size for new school';
    }
    if (isStairsExistingSchool === 'No' && !stairSizeExistingSchool.trim()) {
      newErrors.stairSizeExistingSchool =
        'Please enter stair size for existing school';
    }

    // Ramp: If No, size is required
    if (isRampNewSchool === 'No' && !rampSizeNewSchool.trim()) {
      newErrors.rampSizeNewSchool = 'Please enter ramp size for new school';
    }
    if (isRampExistingSchool === 'No' && !rampSizeExistingSchool.trim()) {
      newErrors.rampSizeExistingSchool =
        'Please enter ramp size for existing school';
    }

    // Drinking water & sanitation
    if (isDirinkingWaterFacility === 'Yes' && !modeOfSupply.trim()) {
      newErrors.modeOfSupply = 'Mode of supply is required';
    }
    if (isSeparateToilets === 'Yes') {
      if (Number(noOfToiletsGirls) <= 0) {
        newErrors.noOfToiletsGirls =
          'Number of girls toilets must be greater than 0';
      }
      if (Number(noOfToiletsBoys) <= 0) {
        newErrors.noOfToiletsBoys =
          'Number of boys toilets must be greater than 0';
      }
    }

    // Library
    if (isLibraryProvision === 'Yes' && Number(noOfBooks) <= 0) {
      newErrors.noOfBooks = 'Number of books must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setIsPlanAttached('No');
    setCoveredArea(0);
    setGroundCoverage(0);
    setTotalCoveredArea(0);
    setCoveredPercentage(0);
    setFar('');
    setTotalRooms(0);
    setNoOfClassRooms(0);
    setRoomRows(createInitialRoomRows());
    setSizeNewSchool('');
    setSizeExistingSchool('');
    setIsStairsNewSchool('No');
    setStairSizeNewSchool('');
    setIsStairsExistingSchool('No');
    setStairSizeExistingSchool('');
    setIsRampNewSchool('No');
    setRampSizeNewSchool('');
    setIsRampExistingSchool('No');
    setRampSizeExistingSchool('');
    setSelectedLabs([]);
    setIsDirinkingWaterFacility('No');
    setModeOfSupply('');
    setIsSeparateToilets('No');
    setNoOfToiletsGirls(0);
    setNoOfToiletsBoys(0);
    setIsLibraryProvision('No');
    setNoOfBooks(0);
    setErrors({});
    setLocalSuccessMsg(null);
    setLocalErrorMsg(null);
    dispatch(resetSaveBuildingDetailsStatus());
  };

  const submitForm = async (): Promise<boolean> => {
    dispatch(resetSaveBuildingDetailsStatus());
    setLocalSuccessMsg(null);
    setLocalErrorMsg(null);

    if (!validateForm()) {
      setLocalErrorMsg(
        'Please fix the highlighted validation errors before saving.'
      );
      return false;
    }

    const otherRoomsPayload: BuildingOtherRoomPayload[] = roomRows.map(
      (row) => ({
        roomType: row.roomType,
        lentered: row.lentered === 'Yes',
        length: row.lentered === 'Yes' ? String(row.length) : '0',
        breadth: row.lentered === 'Yes' ? String(row.breadth) : '0',
        height: row.lentered === 'Yes' ? String(row.height) : '0',
      })
    );

    const sanitizedLabIds = extractNumericIds(selectedLabs).join(',');

    const payload: SaveBuildingDetailsPayload = {
      appId: activeAppId,
      isPlanAttached: isPlanAttached === 'Yes',
      coveredArea: Number(coveredArea) || 0,
      groundCoverage: Number(groundCoverage) || 0,
      coveredPercentage: Number(coveredPercentage) || 0,
      totalCoveredArea: Number(totalCoveredArea) || 0,
      far: far.trim(),
      totalRooms: Number(totalRooms) || 0,
      noOfClassRooms: Number(noOfClassRooms) || 0,
      sizeNewSchool: sizeNewSchool.trim(),
      sizeExistingSchool: sizeExistingSchool.trim(),
      isStairsNewSchool: isStairsNewSchool === 'Yes',
      stairSizeNewSchool:
        isStairsNewSchool === 'No' ? stairSizeNewSchool.trim() : '',
      isStairsExistingSchool: isStairsExistingSchool === 'Yes',
      stairSizeExistingSchool:
        isStairsExistingSchool === 'No' ? stairSizeExistingSchool.trim() : '',
      isRampNewSchool: isRampNewSchool === 'Yes',
      rampSizeNewSchool:
        isRampNewSchool === 'No' ? rampSizeNewSchool.trim() : '',
      isRampExistingSchool: isRampExistingSchool === 'Yes',
      rampSizeExistingSchool:
        isRampExistingSchool === 'No' ? rampSizeExistingSchool.trim() : '',
      laboratory: sanitizedLabIds,
      isDirinkingWaterFacility: isDirinkingWaterFacility === 'Yes',
      modeOfSupply:
        isDirinkingWaterFacility === 'Yes' ? modeOfSupply.trim() : '',
      isSeparateToilets: isSeparateToilets === 'Yes',
      noOfToiletsGirls: Number(noOfToiletsGirls) || 0,
      noOfToiletsBoys: Number(noOfToiletsBoys) || 0,
      isLibraryProvision: isLibraryProvision === 'Yes' ? 1 : 0,
      noOfBooks: isLibraryProvision === 'Yes' ? Number(noOfBooks) || 0 : 0,
      otherRooms: otherRoomsPayload,
    };

    const resultAction = await dispatch(saveForm1BuildingDetails(payload));

    if (saveForm1BuildingDetails.fulfilled.match(resultAction)) {
      const responseObj = resultAction.payload as
        | Record<string, unknown>
        | undefined;

      if (
        responseObj &&
        typeof responseObj === 'object' &&
        responseObj.status === false
      ) {
        setLocalErrorMsg(
          String(
            responseObj.message ||
              responseObj.error ||
              'Failed to save Building Details.'
          )
        );
        return false;
      }

      const apiSuccessText = String(
        responseObj?.message ||
          responseObj?.response ||
          saveBuildingDetailsSuccess ||
          'Building Details saved successfully!'
      );
      setLocalSuccessMsg(apiSuccessText);

      // Pause briefly so the user clearly sees the green success message before navigating to the next tab
      await new Promise((resolve) => setTimeout(resolve, 900));
      return true;
    }

    const rejectedMsg =
      (resultAction.payload as string) ||
      saveBuildingDetailsError ||
      'Failed to save Building Details. Please try again.';
    setLocalErrorMsg(rejectedMsg);
    return false;
  };

  useImperativeHandle(ref, () => ({
    submitForm,
    resetForm,
  }));

  const displayedError = localErrorMsg || saveBuildingDetailsError;
  const displayedSuccess = localSuccessMsg || saveBuildingDetailsSuccess;

  return (
    <Stack gap="lg">
      {/* Heading */}
      <Group justify="space-between" align="center">
        <Stack gap={2}>
          <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
            Building Details
          </Title>
          <Text size="sm" c="dimmed">
            Proposed Building Details
          </Text>
        </Stack>
        {loadingSectionDetails && <Loader size="sm" />}
      </Group>

      {(displayedError || displayedSuccess) && (
        <div ref={alertRef}>
          {displayedError && (
            <Alert
              color="red"
              title="Error"
              variant="light"
              withCloseButton
              onClose={() => {
                setLocalErrorMsg(null);
                dispatch(resetSaveBuildingDetailsStatus());
              }}
            >
              {displayedError}
            </Alert>
          )}

          {displayedSuccess && (
            <Alert
              color="green"
              title="Success"
              variant="light"
              withCloseButton
              onClose={() => {
                setLocalSuccessMsg(null);
                dispatch(resetSaveBuildingDetailsStatus());
              }}
            >
              {displayedSuccess}
            </Alert>
          )}
        </div>
      )}

      <Divider />

      {/* A. Proposed Plan details */}
      <Stack gap="xs">
        <FormSectionTitle letter="A" title="Proposed Plan" />
        <Select
          label="Proposed plan whether attached or duly signed by registered architect and owner or lessee"
          placeholder="Select"
          data={yesNoOptions}
          value={isPlanAttached}
          onChange={(val) => {
            setIsPlanAttached((val as 'Yes' | 'No') || 'No');
            if (val) clearFieldErrors('isPlanAttached');
          }}
          error={errors.isPlanAttached}
          withAsterisk
        />

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <NumberInput
            label="Covered area"
            value={coveredArea}
            onChange={(val) => {
              setCoveredArea(val);
              if (Number(val) > 0) clearFieldErrors('coveredArea');
            }}
            error={errors.coveredArea}
            min={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Ground Coverage"
            description="For new school; it should be confirming to Urban Development Department, Town and Country Planning Department, Panchayat and Development Department whichever is applicable."
            inputWrapperOrder={hintBelow}
            value={groundCoverage}
            onChange={(val) => {
              setGroundCoverage(val);
              if (Number(val) > 0) clearFieldErrors('groundCoverage');
            }}
            error={errors.groundCoverage}
            min={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Total covered area (in Sq. Ft.)"
            description="If more than one floor"
            inputWrapperOrder={hintBelow}
            value={totalCoveredArea}
            onChange={(val) => {
              setTotalCoveredArea(val);
              if (Number(val) > 0) clearFieldErrors('totalCoveredArea');
            }}
            error={errors.totalCoveredArea}
            min={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Percentage of Ground Coverage (in Sq. Ft.)"
            value={coveredPercentage}
            onChange={(val) => {
              setCoveredPercentage(val);
              if (Number(val) > 0 && Number(val) <= 100) {
                clearFieldErrors('coveredPercentage');
              }
            }}
            error={errors.coveredPercentage}
            min={0}
            max={100}
            hideControls
            withAsterisk
          />
          <TextInput
            label="FAR"
            description="Floor Area Ratio (for new school)"
            inputWrapperOrder={hintBelow}
            placeholder="Enter FAR"
            value={far}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setFar(val);
              if (val.trim()) clearFieldErrors('far');
            }}
            error={errors.far}
            withAsterisk
          />
        </SimpleGrid>
      </Stack>

      {/* B. Room details */}
      <Stack gap="xs">
        <FormSectionTitle letter="B" title="Room Details" />

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <NumberInput
            label="Total no. of rooms"
            value={totalRooms}
            onChange={(val) => {
              setTotalRooms(val);
              if (Number(val) > 0) {
                clearFieldErrors('totalRooms');
                if (Number(noOfClassRooms) <= Number(val)) {
                  clearFieldErrors('noOfClassRooms');
                }
              }
            }}
            error={errors.totalRooms}
            min={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="No. of class rooms"
            description="One classroom for each section"
            inputWrapperOrder={hintBelow}
            value={noOfClassRooms}
            onChange={(val) => {
              setNoOfClassRooms(val);
              if (Number(val) > 0 && Number(val) <= Number(totalRooms)) {
                clearFieldErrors('noOfClassRooms');
              }
            }}
            error={errors.noOfClassRooms}
            min={0}
            hideControls
            withAsterisk
          />
        </SimpleGrid>

        <Text fw={600} c="var(--p-navy)">
          List of other rooms in the building
        </Text>
        <Table.ScrollContainer minWidth={720}>
          <Table verticalSpacing="xs" withTableBorder highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>
                  Room type <Star />
                </Table.Th>
                <Table.Th className="md:w-28 w-24">
                  Lentered <Star />
                </Table.Th>
                {dimensions.map((dim) => (
                  <Table.Th key={dim}>
                    {dim} <Star />
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {roomRows.map((row, idx) => {
                const isYes = row.lentered === 'Yes';
                return (
                  <Table.Tr key={row.roomType}>
                    <Table.Td>
                      <Text size="sm">{row.roomType}</Text>
                    </Table.Td>
                    <Table.Td>
                      <SegmentedControl
                        size="xs"
                        data={['Yes', 'No']}
                        value={row.lentered}
                        onChange={(val) =>
                          updateRoomRow(idx, 'lentered', val as 'Yes' | 'No')
                        }
                        aria-label={`${row.roomType} lentered`}
                      />
                    </Table.Td>
                    <Table.Td>
                      <NumberInput
                        placeholder={isYes ? 'Length *' : 'Length'}
                        aria-label={`${row.roomType} Length`}
                        value={row.length === '' ? '' : Number(row.length)}
                        onChange={(val) =>
                          updateRoomRow(
                            idx,
                            'length',
                            val === '' ? '' : String(val)
                          )
                        }
                        disabled={!isYes}
                        min={0}
                        error={errors[`room_${idx}_length`]}
                        hideControls
                      />
                    </Table.Td>
                    <Table.Td>
                      <NumberInput
                        placeholder={isYes ? 'Breadth *' : 'Breadth'}
                        aria-label={`${row.roomType} Breadth`}
                        value={row.breadth === '' ? '' : Number(row.breadth)}
                        onChange={(val) =>
                          updateRoomRow(
                            idx,
                            'breadth',
                            val === '' ? '' : String(val)
                          )
                        }
                        disabled={!isYes}
                        min={0}
                        error={errors[`room_${idx}_breadth`]}
                        hideControls
                      />
                    </Table.Td>
                    <Table.Td>
                      <NumberInput
                        placeholder={isYes ? 'Height *' : 'Height'}
                        aria-label={`${row.roomType} Height`}
                        value={row.height === '' ? '' : Number(row.height)}
                        onChange={(val) =>
                          updateRoomRow(
                            idx,
                            'height',
                            val === '' ? '' : String(val)
                          )
                        }
                        disabled={!isYes}
                        min={0}
                        error={errors[`room_${idx}_height`]}
                        hideControls
                      />
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Stack>

      {/* C. Verandah */}
      <Stack gap="xs">
        <FormSectionTitle letter="C" title="Verandah" />
        <SimpleGrid
          cols={{ base: 1, sm: 2 }}
          spacing="sm"
          style={{ alignItems: 'end' }}
        >
          <TextInput
            label="For new school: 8' for single loaded and 10' for double loaded"
            placeholder="Size"
            value={sizeNewSchool}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setSizeNewSchool(val);
              if (val.trim()) clearFieldErrors('sizeNewSchool');
            }}
            error={errors.sizeNewSchool}
          />
          <TextInput
            label="For existing school: 6' for single loaded and 8' for double loaded"
            placeholder="Size"
            value={sizeExistingSchool}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setSizeExistingSchool(val);
              if (val.trim()) clearFieldErrors('sizeExistingSchool');
            }}
            error={errors.sizeExistingSchool}
          />
        </SimpleGrid>
      </Stack>

      {/* D. Stairs */}
      <Stack gap="xs">
        <FormSectionTitle letter="D" title="Stairs" />
        <Stack gap="md">
          <SimpleGrid
            cols={{ base: 1, sm: 2 }}
            spacing="sm"
            style={{ alignItems: 'end' }}
          >
            <Select
              label="For new school: 6' width"
              placeholder="Select"
              data={yesNoOptions}
              value={isStairsNewSchool}
              onChange={(val) => {
                const next = (val as 'Yes' | 'No') || 'No';
                setIsStairsNewSchool(next);
                if (next === 'Yes') clearFieldErrors('stairSizeNewSchool');
              }}
              withAsterisk
            />
            <TextInput
              label="If no, size"
              placeholder="Size"
              value={stairSizeNewSchool}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setStairSizeNewSchool(val);
                if (val.trim()) clearFieldErrors('stairSizeNewSchool');
              }}
              disabled={isStairsNewSchool === 'Yes'}
              error={errors.stairSizeNewSchool}
              withAsterisk={isStairsNewSchool === 'No'}
            />
          </SimpleGrid>

          <SimpleGrid
            cols={{ base: 1, sm: 2 }}
            spacing="sm"
            style={{ alignItems: 'end' }}
          >
            <Select
              label={`For existing school: 4'-6" width. Additional stair after linear distance of 100'`}
              placeholder="Select"
              data={yesNoOptions}
              value={isStairsExistingSchool}
              onChange={(val) => {
                const next = (val as 'Yes' | 'No') || 'No';
                setIsStairsExistingSchool(next);
                if (next === 'Yes') clearFieldErrors('stairSizeExistingSchool');
              }}
              withAsterisk
            />
            <TextInput
              label="If no, size"
              placeholder="Size"
              value={stairSizeExistingSchool}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setStairSizeExistingSchool(val);
                if (val.trim()) clearFieldErrors('stairSizeExistingSchool');
              }}
              disabled={isStairsExistingSchool === 'Yes'}
              error={errors.stairSizeExistingSchool}
              withAsterisk={isStairsExistingSchool === 'No'}
            />
          </SimpleGrid>
        </Stack>
      </Stack>

      {/* E. Ramp */}
      <Stack gap="xs">
        <FormSectionTitle letter="E" title="Ramp" />
        <Stack gap="md">
          <SimpleGrid
            cols={{ base: 1, sm: 2 }}
            spacing="sm"
            style={{ alignItems: 'end' }}
          >
            <Select
              label="For new school: 6' width"
              placeholder="Select"
              data={yesNoOptions}
              value={isRampNewSchool}
              onChange={(val) => {
                const next = (val as 'Yes' | 'No') || 'No';
                setIsRampNewSchool(next);
                if (next === 'Yes') clearFieldErrors('rampSizeNewSchool');
              }}
              withAsterisk
            />
            <TextInput
              label="If no, size"
              placeholder="Size"
              value={rampSizeNewSchool}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setRampSizeNewSchool(val);
                if (val.trim()) clearFieldErrors('rampSizeNewSchool');
              }}
              disabled={isRampNewSchool === 'Yes'}
              error={errors.rampSizeNewSchool}
              withAsterisk={isRampNewSchool === 'No'}
            />
          </SimpleGrid>

          <SimpleGrid
            cols={{ base: 1, sm: 2 }}
            spacing="sm"
            style={{ alignItems: 'end' }}
          >
            <Select
              label={`For existing school: 6' width. If the school doesn't provide a ramp, then it should arrange the classes for the handicapped students on the ground floor`}
              placeholder="Select"
              data={yesNoOptions}
              value={isRampExistingSchool}
              onChange={(val) => {
                const next = (val as 'Yes' | 'No') || 'No';
                setIsRampExistingSchool(next);
                if (next === 'Yes') clearFieldErrors('rampSizeExistingSchool');
              }}
              withAsterisk
            />
            <TextInput
              label="If no, size"
              placeholder="Size"
              value={rampSizeExistingSchool}
              onChange={(e) => {
                const val = e.currentTarget.value;
                setRampSizeExistingSchool(val);
                if (val.trim()) clearFieldErrors('rampSizeExistingSchool');
              }}
              disabled={isRampExistingSchool === 'Yes'}
              error={errors.rampSizeExistingSchool}
              withAsterisk={isRampExistingSchool === 'No'}
            />
          </SimpleGrid>
        </Stack>
      </Stack>

      {/* F. Provision of laboratory */}
      <Stack gap="xs">
        <FormSectionTitle letter="F" title="Provision of Laboratory" />
        <Checkbox.Group
          value={selectedLabs}
          onChange={(vals) => setSelectedLabs(extractNumericIds(vals))}
        >
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
            {laboratoryOptions.map((lab) => (
              <Checkbox key={lab.value} value={lab.value} label={lab.label} />
            ))}
          </SimpleGrid>
        </Checkbox.Group>
      </Stack>

      {/* G. Drinking water and sanitation */}
      <Stack gap="xs">
        <FormSectionTitle letter="G" title="Drinking Water & Sanitation" />
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <Select
            label="Is drinking water facility?"
            placeholder="Select"
            data={yesNoOptions}
            value={isDirinkingWaterFacility}
            onChange={(val) => {
              const next = (val as 'Yes' | 'No') || 'No';
              setIsDirinkingWaterFacility(next);
              if (next === 'No') clearFieldErrors('modeOfSupply');
            }}
            withAsterisk
          />
          <TextInput
            label="Mode of supply"
            placeholder="Mode of supply"
            value={modeOfSupply}
            onChange={(e) => {
              const val = e.currentTarget.value;
              setModeOfSupply(val);
              if (val.trim()) clearFieldErrors('modeOfSupply');
            }}
            disabled={isDirinkingWaterFacility === 'No'}
            error={errors.modeOfSupply}
            withAsterisk={isDirinkingWaterFacility === 'Yes'}
          />
          <Select
            label="Toilets & urinals separated for boys and girls"
            placeholder="Select"
            data={yesNoOptions}
            value={isSeparateToilets}
            onChange={(val) => {
              const next = (val as 'Yes' | 'No') || 'No';
              setIsSeparateToilets(next);
              if (next === 'No') {
                clearFieldErrors('noOfToiletsGirls', 'noOfToiletsBoys');
              }
            }}
            withAsterisk
          />
          <NumberInput
            label="Number of toilets for the girls"
            value={noOfToiletsGirls}
            onChange={(val) => {
              setNoOfToiletsGirls(val);
              if (Number(val) > 0) clearFieldErrors('noOfToiletsGirls');
            }}
            error={errors.noOfToiletsGirls}
            min={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Number of toilets for the boys"
            value={noOfToiletsBoys}
            onChange={(val) => {
              setNoOfToiletsBoys(val);
              if (Number(val) > 0) clearFieldErrors('noOfToiletsBoys');
            }}
            error={errors.noOfToiletsBoys}
            min={0}
            hideControls
            withAsterisk
          />
        </SimpleGrid>
      </Stack>

      {/* H. Library */}
      <Stack gap="xs">
        <FormSectionTitle letter="H" title="Library" />
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <Select
            label="Provision of library"
            placeholder="Select"
            data={yesNoOptions}
            value={isLibraryProvision}
            onChange={(val) => {
              const next = (val as 'Yes' | 'No') || 'No';
              setIsLibraryProvision(next);
              if (next === 'No') clearFieldErrors('noOfBooks');
            }}
            withAsterisk
          />
          <NumberInput
            label="Number of books"
            value={noOfBooks}
            onChange={(val) => {
              setNoOfBooks(val);
              if (Number(val) > 0) clearFieldErrors('noOfBooks');
            }}
            disabled={isLibraryProvision === 'No'}
            error={errors.noOfBooks}
            min={0}
            hideControls
            withAsterisk
          />
        </SimpleGrid>
      </Stack>
    </Stack>
  );
});

export default BuildingDetails;
