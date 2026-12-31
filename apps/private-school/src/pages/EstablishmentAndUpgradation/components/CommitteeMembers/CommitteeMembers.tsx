import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useState,
} from 'react';
import {
  Alert,
  Button,
  Divider,
  Loader,
  NumberInput,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconCheck,
  IconInfoCircle,
} from '@tabler/icons-react';
import { yesNoOptions } from '../../data/options';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1SectionDetails,
  removeForm1ClassRoomDetails,
  resetClassRoomActionStatus,
  saveForm1ClassRoomDetails,
} from '../../../../redux/form1/form1Slice';
import { ClassRoomItem } from '../../../../redux/form1/form1Types';

export interface ClassRoomDraft {
  totalRooms: string;
  lentered: string;
  length: string;
  breadth: string;
  height: string;
  area: string;
  studentsToAdjust: string;
  totalStudents: string;
}

const emptyDraft: ClassRoomDraft = {
  totalRooms: '',
  lentered: '',
  length: '',
  breadth: '',
  height: '',
  area: '',
  studentsToAdjust: '',
  totalStudents: '',
};

/* Table columns: key in the row, header label and input placeholder */
const columns: {
  key: keyof ClassRoomDraft;
  label: string;
  placeholder: string;
}[] = [
  { key: 'totalRooms', label: 'Total Rooms', placeholder: 'Total rooms' },
  { key: 'lentered', label: 'Lentered', placeholder: 'Please select' },
  { key: 'length', label: 'Length', placeholder: 'Length' },
  { key: 'breadth', label: 'Breadth', placeholder: 'Breadth' },
  { key: 'height', label: 'Height', placeholder: 'Height' },
  { key: 'area', label: 'Area (Sq. ft. each room)', placeholder: 'Area' },
  {
    key: 'studentsToAdjust',
    label: 'No. of students to be adjusted',
    placeholder: 'Students to be adjusted',
  },
  {
    key: 'totalStudents',
    label: 'Total no. of students',
    placeholder: 'Total students',
  },
];

export interface ClassRoomDetailsRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

interface ClassRoomDetailsProps {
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

/* Step 6 of Form-I: Classroom Details */
export const ClassRoomDetails = forwardRef<
  ClassRoomDetailsRef,
  ClassRoomDetailsProps
>(({ appId: propAppId, headCode }, ref) => {
  const dispatch = useAppDispatch();
  const {
    savedAppId,
    form1Heads,
    activeSectionDetails,
    activeSectionHeadCode,
    loadingSectionDetails,
    classRooms,
    savingClassRoom,
    removingClassRoomId,
    classRoomActionError,
    classRoomActionSuccess,
  } = useAppSelector((state) => state.form1);

  const [draft, setDraft] = useState<ClassRoomDraft>(emptyDraft);
  const [draftErrors, setDraftErrors] = useState<
    Partial<Record<keyof ClassRoomDraft, string>>
  >({});
  const [localError, setLocalError] = useState<string | null>(null);

  // Resolve AppId from form1Heads -> propAppId -> savedAppId -> fallback
  const resolvedAppId = (() => {
    const headWithId = form1Heads?.sideBarHeads?.find(
      (h) => h.appId !== null && Number(h.appId) > 0
    );
    if (headWithId) return Number(headWithId.appId);
    if (propAppId && propAppId > 0) return propAppId;
    if (savedAppId && savedAppId > 0) return savedAppId;
    return DEFAULT_FALLBACK_APP_ID;
  })();

  const resolvedHeadCode = useMemo(() => {
    if (headCode) return headCode;
    const found = form1Heads?.sideBarHeads?.find(
      (h) =>
        h.headCode?.toLowerCase().includes('class') ||
        h.headTitle?.toLowerCase().includes('class room') ||
        h.headTitle?.toLowerCase().includes('classroom')
    );
    return found?.headCode || 'ClassRoom';
  }, [headCode, form1Heads]);

  // Fetch existing Classroom Details on load
  useEffect(() => {
    if (resolvedAppId > 0 && resolvedHeadCode) {
      dispatch(
        fetchForm1SectionDetails({
          appId: resolvedAppId,
          headCode: resolvedHeadCode,
        })
      );
    }
  }, [dispatch, resolvedAppId, resolvedHeadCode]);

  useEffect(() => {
    return () => {
      dispatch(resetClassRoomActionStatus());
    };
  }, [dispatch]);

  // Parse ClassRoomList from activeSectionDetails (handles stringified JSON array)
  const displayedRooms: ClassRoomItem[] = useMemo(() => {
    if (classRooms && classRooms.length > 0) {
      return classRooms;
    }

    if (!activeSectionDetails) {
      return [];
    }

    const isMatchingHead =
      !activeSectionHeadCode ||
      activeSectionHeadCode.trim().toLowerCase() ===
        resolvedHeadCode.trim().toLowerCase() ||
      activeSectionHeadCode.toLowerCase().includes('class');

    if (!isMatchingHead) {
      return [];
    }

    let rawList: unknown = Array.isArray(activeSectionDetails)
      ? activeSectionDetails
      : (activeSectionDetails as Record<string, unknown>)?.ClassRoomList ??
        (activeSectionDetails as Record<string, unknown>)?.classRoomList ??
        (activeSectionDetails as Record<string, unknown>)?.classRooms ??
        (activeSectionDetails as Record<string, unknown>)?.ClassRooms ??
        (activeSectionDetails as Record<string, unknown>)?.list ??
        (activeSectionDetails as Record<string, unknown>)?.response ??
        (activeSectionDetails as Record<string, unknown>)?.data ??
        [];

    if (typeof rawList === 'string' && rawList.trim().length > 0) {
      try {
        rawList = JSON.parse(rawList);
      } catch (err) {
        console.error('Failed to parse ClassRoomList JSON:', err);
        return [];
      }
    }

    if (!Array.isArray(rawList)) return [];

    return rawList
      .map((item): ClassRoomItem | null => {
        if (!item || typeof item !== 'object') return null;
        const obj = item as Record<string, unknown>;
        const lenteredRaw = pickVal(obj, 'Lentered', 'lentered');
        const isLentered =
          lenteredRaw === true ||
          lenteredRaw === 1 ||
          String(lenteredRaw).toLowerCase() === 'true' ||
          String(lenteredRaw).toLowerCase() === 'yes';

        return {
          psClassRoomId: Number(
            pickVal(obj, 'PSClassRoomId', 'psClassRoomId', 'id', 'Id') ?? 0
          ),
          appId: Number(pickVal(obj, 'AppId', 'appId') ?? resolvedAppId),
          total_Rooms: Number(
            pickVal(obj, 'TotalRooms', 'totalRooms', 'total_Rooms') ?? 0
          ),
          lentered: isLentered,
          length: String(pickVal(obj, 'Length', 'length') ?? ''),
          breadth: String(pickVal(obj, 'Breadth', 'breadth') ?? ''),
          height: String(pickVal(obj, 'Height', 'height') ?? ''),
          area_SqFtEeachRoom: String(
            pickVal(
              obj,
              'AreaSqft',
              'areaSqft',
              'area_SqFtEeachRoom',
              'Area_SqFtEeachRoom',
              'area'
            ) ?? ''
          ),
          noOfStudentsToBeAdjustment: Number(
            pickVal(
              obj,
              'NoOfStudentsToBeAdjustment',
              'noOfStudentsToBeAdjustment',
              'studentsToAdjust'
            ) ?? 0
          ),
          totalNoOfStudents: Number(
            pickVal(
              obj,
              'TotalNoOfStudents',
              'totalNoOfStudents',
              'totalStudents'
            ) ?? 0
          ),
        };
      })
      .filter((r): r is ClassRoomItem => r !== null);
  }, [
    classRooms,
    activeSectionDetails,
    activeSectionHeadCode,
    resolvedHeadCode,
    resolvedAppId,
  ]);

  const setField = (key: keyof ClassRoomDraft, value: string) => {
    setDraft((prev) => {
      const nextDraft = { ...prev, [key]: value };
      if (key === 'length' || key === 'breadth') {
        const l = Number(key === 'length' ? value : prev.length);
        const b = Number(key === 'breadth' ? value : prev.breadth);
        if (l > 0 && b > 0) {
          nextDraft.area = String(Number((l * b).toFixed(2)));
        }
      }
      return nextDraft;
    });
    if (localError) setLocalError(null);
    if (draftErrors[key]) {
      setDraftErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        if (key === 'length' || key === 'breadth') {
          delete copy.area;
        }
        return copy;
      });
    }
  };

  const validateDraft = (): boolean => {
    const errs: Partial<Record<keyof ClassRoomDraft, string>> = {};

    if (!draft.totalRooms || Number(draft.totalRooms) <= 0) {
      errs.totalRooms = 'Required (> 0)';
    }
    if (!draft.lentered) {
      errs.lentered = 'Select Yes or No';
    }
    if (!draft.length || Number(draft.length) <= 0) {
      errs.length = 'Required (> 0)';
    }
    if (!draft.breadth || Number(draft.breadth) <= 0) {
      errs.breadth = 'Required (> 0)';
    }
    if (!draft.height || Number(draft.height) <= 0) {
      errs.height = 'Required (> 0)';
    }
    if (!draft.area || Number(draft.area) <= 0) {
      errs.area = 'Required (> 0)';
    }
    if (!draft.studentsToAdjust || Number(draft.studentsToAdjust) <= 0) {
      errs.studentsToAdjust = 'Required (> 0)';
    }
    if (!draft.totalStudents || Number(draft.totalStudents) <= 0) {
      errs.totalStudents = 'Required (> 0)';
    }

    setDraftErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddRoom = async () => {
    setLocalError(null);

    if (!validateDraft()) {
      setLocalError(
        'Please fill all mandatory classroom details correctly before clicking Add.'
      );
      return;
    }

    const result = await dispatch(
      saveForm1ClassRoomDetails({
        headCode: resolvedHeadCode,
        payload: {
          appId: resolvedAppId,
          total_Rooms: Number(draft.totalRooms) || 0,
          lentered: draft.lentered === 'Yes',
          length: String(draft.length).trim(),
          breadth: String(draft.breadth).trim(),
          height: String(draft.height).trim(),
          area_SqFtEeachRoom: String(draft.area).trim(),
          noOfStudentsToBeAdjustment: Number(draft.studentsToAdjust) || 0,
          totalNoOfStudents: Number(draft.totalStudents) || 0,
        },
      })
    );

    if (saveForm1ClassRoomDetails.fulfilled.match(result)) {
      setDraft(emptyDraft);
      setDraftErrors({});
      setLocalError(null);
      dispatch(
        fetchForm1SectionDetails({
          appId: resolvedAppId,
          headCode: resolvedHeadCode,
        })
      );
    }
  };

  const handleRemoveRoom = async (psClassRoomId: number) => {
    setLocalError(null);
    const result = await dispatch(
      removeForm1ClassRoomDetails({
        headCode: resolvedHeadCode,
        payload: {
          appId: resolvedAppId,
          psClassRoomId,
        },
      })
    );

    if (removeForm1ClassRoomDetails.fulfilled.match(result)) {
      dispatch(
        fetchForm1SectionDetails({
          appId: resolvedAppId,
          headCode: resolvedHeadCode,
        })
      );
    }
  };

  // Validate on "Save and Next" before navigating to Staff Statement
  const submitForm = async (): Promise<boolean> => {
    setLocalError(null);

    if (displayedRooms.length === 0) {
      setLocalError(
        'Please add at least one Classroom before proceeding to Staff Statement.'
      );
      return false;
    }

    return true;
  };

  const resetForm = () => {
    setDraft(emptyDraft);
    setDraftErrors({});
    setLocalError(null);
    dispatch(resetClassRoomActionStatus());
  };

  useImperativeHandle(ref, () => ({
    submitForm,
    resetForm,
  }));

  const formatCellDisplay = (
    room: ClassRoomItem,
    key: keyof ClassRoomDraft
  ): string | number => {
    switch (key) {
      case 'totalRooms':
        return room.total_Rooms;
      case 'lentered':
        return room.lentered ? 'Yes' : 'No';
      case 'length':
        return room.length;
      case 'breadth':
        return room.breadth;
      case 'height':
        return room.height;
      case 'area':
        return room.area_SqFtEeachRoom;
      case 'studentsToAdjust':
        return room.noOfStudentsToBeAdjustment;
      case 'totalStudents':
        return room.totalNoOfStudents;
      default:
        return '';
    }
  };

  const activeError = localError || classRoomActionError;

  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
          Classroom Details
        </Title>
        <Text size="sm" c="dimmed">
          List of Classrooms in the building
        </Text>
      </Stack>

      <Divider />

      <Alert
        variant="light"
        color="blue"
        title="Classroom size"
        icon={<IconInfoCircle size={16} />}
      >
        <Text size="sm">New school: 24' × 18' × 10' @ 10 Sq. Ft./Student</Text>
        <Text size="sm">
          Existing school: I-VIII Class @ 9 Sq. Ft./Student, IX-XII Class @ 10
          Sq. Ft./Student
        </Text>
      </Alert>

      {loadingSectionDetails && (
        <Alert color="blue" icon={<Loader size={16} />}>
          Loading Classroom Details...
        </Alert>
      )}

      {activeError && (
        <Alert
          icon={<IconAlertCircle size={16} />}
          color="red"
          title={activeError}
          withCloseButton
          onClose={() => {
            setLocalError(null);
            dispatch(resetClassRoomActionStatus());
          }}
        />
      )}

      {classRoomActionSuccess && !activeError && (
        <Alert
          icon={<IconCheck size={16} />}
          color="green"
          title="Success"
          withCloseButton
          onClose={() => dispatch(resetClassRoomActionStatus())}
        >
          {classRoomActionSuccess}
        </Alert>
      )}

      <Table.ScrollContainer minWidth={1000}>
        <Table verticalSpacing="xs" withTableBorder>
          <Table.Thead>
            <Table.Tr>
              {columns.map((col) => (
                <Table.Th key={col.key}>
                  {col.label}{' '}
                  <Text span c="red" inherit>
                    *
                  </Text>
                </Table.Th>
              ))}
              <Table.Th w={120}>Action</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {/* Added classrooms from API */}
            {displayedRooms.map((room, index) => (
              <Table.Tr
                key={
                  room.psClassRoomId > 0
                    ? room.psClassRoomId
                    : `classroom-${index}`
                }
              >
                {columns.map((col) => (
                  <Table.Td key={col.key}>
                    {formatCellDisplay(room, col.key)}
                  </Table.Td>
                ))}
                <Table.Td>
                  <Button
                    color="red"
                    variant="light"
                    size="xs"
                    loading={removingClassRoomId === room.psClassRoomId}
                    disabled={
                      savingClassRoom ||
                      removingClassRoomId !== null ||
                      room.psClassRoomId <= 0
                    }
                    onClick={() => handleRemoveRoom(room.psClassRoomId)}
                  >
                    Remove
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}

            {/* Entry row */}
            <Table.Tr>
              {columns.map((col) => (
                <Table.Td key={col.key}>
                  {col.key === 'lentered' ? (
                    <Select
                      placeholder={col.placeholder}
                      aria-label={col.label}
                      data={yesNoOptions}
                      value={draft.lentered || null}
                      error={draftErrors.lentered}
                      disabled={savingClassRoom}
                      onChange={(value) => setField('lentered', value ?? '')}
                    />
                  ) : (
                    <NumberInput
                      placeholder={col.placeholder}
                      aria-label={col.label}
                      hideControls
                      min={0}
                      value={
                        draft[col.key] === '' ? '' : Number(draft[col.key])
                      }
                      error={draftErrors[col.key]}
                      disabled={savingClassRoom}
                      onChange={(value) =>
                        setField(col.key, value === '' ? '' : String(value))
                      }
                    />
                  )}
                </Table.Td>
              ))}
              <Table.Td>
                <Button
                  color="green"
                  variant="light"
                  size="xs"
                  loading={savingClassRoom}
                  disabled={removingClassRoomId !== null}
                  onClick={handleAddRoom}
                >
                  Add
                </Button>
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Stack>
  );
});

ClassRoomDetails.displayName = 'ClassRoomDetails';

export default ClassRoomDetails;
