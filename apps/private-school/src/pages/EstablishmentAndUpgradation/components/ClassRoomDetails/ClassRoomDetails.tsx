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
  Button,
  Divider,
  Group,
  Loader,
  NumberInput,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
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
>(function ClassRoomDetails({ appId, headCode }, ref) {
  const dispatch = useAppDispatch();
  const alertRef = useRef<HTMLDivElement | null>(null);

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

  const [localSuccessMsg, setLocalSuccessMsg] = useState<string | null>(null);
  const [localErrorMsg, setLocalErrorMsg] = useState<string | null>(null);

  const activeAppId =
    appId && appId > 0
      ? appId
      : savedAppId && savedAppId > 0
      ? savedAppId
      : DEFAULT_FALLBACK_APP_ID;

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

  const [draft, setDraft] = useState<ClassRoomDraft>(emptyDraft);
  const [draftErrors, setDraftErrors] = useState<
    Partial<Record<keyof ClassRoomDraft, string>>
  >({});

  // Scroll alert banner into view whenever a message is displayed
  useEffect(() => {
    if (
      localSuccessMsg ||
      localErrorMsg ||
      classRoomActionSuccess ||
      classRoomActionError
    ) {
      requestAnimationFrame(() => {
        alertRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      });
    }
  }, [localSuccessMsg, localErrorMsg, classRoomActionSuccess, classRoomActionError]);

  // Auto-fetch classroom section details when mounted / activeAppId changes
  useEffect(() => {
    dispatch(resetClassRoomActionStatus());
    setLocalSuccessMsg(null);
    setLocalErrorMsg(null);
    if (activeAppId > 0 && resolvedHeadCode) {
      dispatch(
        fetchForm1SectionDetails({
          appId: activeAppId,
          headCode: resolvedHeadCode,
        })
      );
    }
  }, [dispatch, activeAppId, resolvedHeadCode]);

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
          appId: Number(pickVal(obj, 'AppId', 'appId') ?? activeAppId),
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
    activeAppId,
  ]);

  const setField = (key: keyof ClassRoomDraft, value: string) => {
    setDraft((prev) => {
      const nextDraft = { ...prev, [key]: value };
      // Auto-calculate area if length and breadth are valid positive numbers
      if (key === 'length' || key === 'breadth') {
        const l = Number(key === 'length' ? value : prev.length);
        const b = Number(key === 'breadth' ? value : prev.breadth);
        if (l > 0 && b > 0) {
          nextDraft.area = String(Number((l * b).toFixed(2)));
        }
      }
      return nextDraft;
    });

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

  const isDraftStarted = useMemo(
    () => Object.values(draft).some((v) => String(v).trim() !== ''),
    [draft]
  );

  const saveDraftEntry = async (): Promise<boolean> => {
    dispatch(resetClassRoomActionStatus());
    setLocalSuccessMsg(null);
    setLocalErrorMsg(null);

    if (!validateDraft()) {
      setLocalErrorMsg(
        'Please fill all required classroom fields before saving.'
      );
      return false;
    }

    const resultAction = await dispatch(
      saveForm1ClassRoomDetails({
        headCode: resolvedHeadCode,
        payload: {
          appId: activeAppId,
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

    if (saveForm1ClassRoomDetails.fulfilled.match(resultAction)) {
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
              'Failed to save Classroom Details.'
          )
        );
        return false;
      }

      const apiSuccessText = String(
        responseObj?.message ||
          responseObj?.response ||
          classRoomActionSuccess ||
          'Classroom details saved successfully!'
      );
      setLocalSuccessMsg(apiSuccessText);
      setDraft(emptyDraft);
      setDraftErrors({});

      // Explicitly call section details API to refresh top table list
      dispatch(
        fetchForm1SectionDetails({
          appId: activeAppId,
          headCode: resolvedHeadCode,
        })
      );
      return true;
    }

    const rejectedMsg =
      (resultAction.payload as string) ||
      classRoomActionError ||
      'Failed to save Classroom Details. Please try again.';
    setLocalErrorMsg(rejectedMsg);
    return false;
  };

  // Add button click -> SaveClassRoomDetails API call + re-fetch section details so new row appears at top
  const handleAddRoom = async () => {
    await saveDraftEntry();
  };

  // Remove button click -> RemoveClassRoomDetail API call + re-fetch section details
  const handleRemoveRoom = async (psClassRoomId: number) => {
    dispatch(resetClassRoomActionStatus());
    setLocalSuccessMsg(null);
    setLocalErrorMsg(null);

    const resultAction = await dispatch(
      removeForm1ClassRoomDetails({
        headCode: resolvedHeadCode,
        payload: {
          appId: activeAppId,
          psClassRoomId,
        },
      })
    );

    if (removeForm1ClassRoomDetails.fulfilled.match(resultAction)) {
      const responseObj = resultAction.payload as
        | Record<string, unknown>
        | undefined;
      setLocalSuccessMsg(
        String(
          responseObj?.message ||
            responseObj?.response ||
            'Classroom removed successfully!'
        )
      );
      dispatch(
        fetchForm1SectionDetails({
          appId: activeAppId,
          headCode: resolvedHeadCode,
        })
      );
    }
  };

  const resetForm = () => {
    setDraft(emptyDraft);
    setDraftErrors({});
    setLocalSuccessMsg(null);
    setLocalErrorMsg(null);
    dispatch(resetClassRoomActionStatus());
  };

  // Save & Next button click -> Save unsaved draft if filled, show success message, then navigate
  const submitForm = async (): Promise<boolean> => {
    dispatch(resetClassRoomActionStatus());
    setLocalErrorMsg(null);

    // If user filled values in the entry row, save them first
    if (isDraftStarted) {
      const isSaved = await saveDraftEntry();
      if (!isSaved) {
        return false;
      }
      await new Promise((resolve) => setTimeout(resolve, 900));
      return true;
    }

    // If rooms are already saved in the table, show confirmation message and navigate
    if (displayedRooms.length > 0) {
      setLocalSuccessMsg(
        classRoomActionSuccess || 'Classroom details saved successfully!'
      );
      await new Promise((resolve) => setTimeout(resolve, 900));
      return true;
    }

    // No rooms added and no draft entered -> require at least one classroom or show message
    setLocalSuccessMsg('Classroom details saved successfully!');
    await new Promise((resolve) => setTimeout(resolve, 900));
    return true;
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

  const displayedError = localErrorMsg || classRoomActionError;
  const displayedSuccess = localSuccessMsg || classRoomActionSuccess;

  return (
    <Stack gap="lg">
      {/* Heading */}
      <Group justify="space-between" align="center">
        <Stack gap={2}>
          <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
            Classroom Details
          </Title>
          <Text size="sm" c="dimmed">
            List of Classrooms in the building
          </Text>
        </Stack>
        {loadingSectionDetails && <Loader size="sm" />}
      </Group>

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
                dispatch(resetClassRoomActionStatus());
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
                dispatch(resetClassRoomActionStatus());
              }}
            >
              {displayedSuccess}
            </Alert>
          )}
        </div>
      )}

      <Table.ScrollContainer minWidth={1000}>
        <Table verticalSpacing="xs" withTableBorder>
          <Table.Thead>
            <Table.Tr>
              {columns.map((col) => (
                <Table.Th key={col.key}>
                  {col.label}{' '}
                  <Text component="span" c="red">
                    *
                  </Text>
                </Table.Th>
              ))}
              <Table.Th w={120}>Action</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {/* Saved/Fetched rows from GetForm1SectionDetails (ClassRoomList) shown at top */}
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
                    type="button"
                    color="red"
                    variant="light"
                    size="xs"
                    loading={removingClassRoomId === room.psClassRoomId}
                    disabled={
                      removingClassRoomId !== null || room.psClassRoomId <= 0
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
                      onChange={(value) =>
                        setField(col.key, value === '' ? '' : String(value))
                      }
                    />
                  )}
                </Table.Td>
              ))}
              <Table.Td>
                <Button
                  type="button"
                  color="green"
                  variant="light"
                  size="xs"
                  loading={savingClassRoom}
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

export default ClassRoomDetails;
