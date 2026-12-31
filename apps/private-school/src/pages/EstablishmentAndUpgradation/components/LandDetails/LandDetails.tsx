import {
  Alert,
  Box,
  Divider,
  Flex,
  Group,
  LoadingOverlay,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconAlertCircle, IconCheck } from '@tabler/icons-react';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { toSelectOptions, yesNoOptions } from '../../data/options';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import { fetchDistricts } from '../../../../redux/auth/authSlice';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchForm1Master,
  fetchForm1SectionDetails,
  resetSaveLandDetailsStatus,
  saveForm1LandDetails,
} from '../../../../redux/form1/form1Slice';
import { SaveLandDetailsPayload } from '../../../../redux/form1/form1Types';
import './LandDetails.css';

export interface LandDetailsRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

export interface LandDetailsProps {
  appId?: number;
  headCode?: string;
}

interface LandDetailsFormValues {
  totalArea: number | string;
  isPlayground: string;
  playgroundArea: number | string;
  playgroundDistance: number | string;
  ownerType: string;
  ownerName: string;
  isOwnerhipDocAttached: string;
  lessorName: string;
  address1: string;
  address2: string;
  address3: string;
  lessorDistrict: string;
  lessorZipCode: string;
  lesseeName: string;
  isAuhorized: string;
  isResolutionAttached: string;
  khewat: string;
  isOnePatch: string;
  khasraNo: string;
  noOfPatch: number | string;
  killa: string;
  plotNo: string;
  isSizraAttached: string;
  isEaslyApproachable: string;
}

type LandDetailsErrors = Partial<Record<keyof LandDetailsFormValues, string>>;

function SubTitle({ letter, title }: { letter: string; title: string }) {
  return (
    <Group gap="xs">
      <Box className="land-details__badge">{letter}</Box>
      <Text fw={700} size="sm" c="var(--p-navy)">
        {title}
      </Text>
    </Group>
  );
}

const pickVal = (obj: Record<string, unknown>, ...keys: string[]): unknown => {
  for (const k of keys) {
    if (k in obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  const lower = new Map<string, unknown>();
  Object.entries(obj).forEach(([k, v]) => lower.set(k.toLowerCase(), v));
  for (const k of keys) {
    const val = lower.get(k.toLowerCase());
    if (val !== undefined && val !== null) return val;
  }
  return undefined;
};

const toYesNo = (val: unknown, fallback: 'Yes' | 'No' = 'No'): 'Yes' | 'No' => {
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (typeof val === 'number') return val === 1 ? 'Yes' : 'No';
  if (typeof val === 'string') {
    const v = val.trim().toLowerCase();
    if (v === 'true' || v === 'yes' || v === '1') return 'Yes';
    if (v === 'false' || v === 'no' || v === '0') return 'No';
  }
  return fallback;
};

const INITIAL_VALUES: LandDetailsFormValues = {
  totalArea: 0,
  isPlayground: 'No',
  playgroundArea: 0,
  playgroundDistance: 0,
  ownerType: '',
  ownerName: '',
  isOwnerhipDocAttached: 'No',
  lessorName: '',
  address1: '',
  address2: '',
  address3: '',
  lessorDistrict: '',
  lessorZipCode: '',
  lesseeName: '',
  isAuhorized: 'No',
  isResolutionAttached: 'No',
  khewat: '',
  isOnePatch: 'Yes',
  khasraNo: '',
  noOfPatch: 1,
  killa: '',
  plotNo: '',
  isSizraAttached: 'No',
  isEaslyApproachable: 'No',
};

/* Step 4 of Form-I: Land Details */
export const LandDetails = forwardRef<LandDetailsRef, LandDetailsProps>(
  ({ appId: propAppId, headCode: propHeadCode }, ref) => {
    const dispatch = useAppDispatch();
    const alertRef = useRef<HTMLDivElement | null>(null);
    const { districts } = useAppSelector((state) => state.auth);
    const {
      ownerTypes,
      form1Heads,
      savedAppId,
      activeSectionHeadCode,
      activeSectionDetails,
      loadingSectionDetails,
      loadingByKey,
      savingLandDetails,
      saveLandDetailsError,
      saveLandDetailsSuccess,
    } = useAppSelector((state) => state.form1);

    const [values, setValues] = useState<LandDetailsFormValues>({
      ...INITIAL_VALUES,
    });
    const [errors, setErrors] = useState<LandDetailsErrors>({});
    const [validationBanner, setValidationBanner] = useState<string | null>(
      null
    );
    const [localSuccessMsg, setLocalSuccessMsg] = useState<string | null>(null);

    const activeAppId =
      propAppId && propAppId > 0
        ? propAppId
        : savedAppId && savedAppId > 0
        ? savedAppId
        : DEFAULT_FALLBACK_APP_ID;

    // Resolve headCode dynamically from form1Heads sidebar if not passed via prop
    const resolvedHeadCode = useMemo(() => {
      if (propHeadCode) return propHeadCode;
      const heads = form1Heads?.sideBarHeads ?? [];
      const matched = heads.find(
        (h) =>
          h.headCode?.toLowerCase().includes('land') ||
          h.headTitle?.toLowerCase().includes('land')
      );
      return matched?.headCode || 'LAND_DETAILS';
    }, [propHeadCode, form1Heads]);

    // Scroll alert banner into view whenever success or error appears
    useEffect(() => {
      if (
        validationBanner ||
        saveLandDetailsError ||
        localSuccessMsg ||
        saveLandDetailsSuccess
      ) {
        requestAnimationFrame(() => {
          alertRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        });
      }
    }, [
      validationBanner,
      saveLandDetailsError,
      localSuccessMsg,
      saveLandDetailsSuccess,
    ]);

    // Fetch Haryana Districts & Master Owner Types on mount
    useEffect(() => {
      dispatch(fetchDistricts(Number(6)));
      dispatch(fetchForm1Master({ keys: ['ownerTypes', 'form1Heads'] }));
      return () => {
        dispatch(resetSaveLandDetailsStatus());
      };
    }, [dispatch]);

    // Ensure Section Details are fetched if not already loaded for resolvedHeadCode
    useEffect(() => {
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

    const districtOptions = useMemo(
      () => toSelectOptions(districts),
      [districts]
    );
    const ownershipOptions = useMemo(
      () => toSelectOptions(ownerTypes),
      [ownerTypes]
    );

    const isLeasedSelected = (selectedId: string) => {
      const found = ownerTypes.find((o) => String(o.id) === selectedId);
      return found?.name?.toLowerCase().includes('lease') ?? false;
    };

    const showLeasedSection = isLeasedSelected(values.ownerType);
    const isPlaygroundEnabled = values.isPlayground === 'Yes';
    const isMultiplePatches = values.isOnePatch === 'No';

    const setFieldValue = <K extends keyof LandDetailsFormValues>(
      field: K,
      value: LandDetailsFormValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
      if (validationBanner) setValidationBanner(null);
      if (localSuccessMsg) setLocalSuccessMsg(null);
    };

    // Auto-fill form when GetForm1SectionDetails succeeds for Land Details tab
    useEffect(() => {
      if (
        activeSectionHeadCode === resolvedHeadCode &&
        activeSectionDetails &&
        typeof activeSectionDetails === 'object'
      ) {
        const unwrapped = Array.isArray(activeSectionDetails)
          ? activeSectionDetails[0]
          : (activeSectionDetails as Record<string, unknown>)?.response ??
            (activeSectionDetails as Record<string, unknown>)?.data ??
            activeSectionDetails;

        if (!unwrapped || typeof unwrapped !== 'object') return;

        const raw = unwrapped as Record<string, unknown>;
        const ownerTypeVal = pickVal(raw, 'ownerType', 'OwnerType');
        const districtVal = pickVal(raw, 'lessorDistrict', 'LessorDistrict');

        setValues({
          totalArea: Number(pickVal(raw, 'totalArea', 'TotalArea') ?? 0),
          isPlayground: toYesNo(
            pickVal(raw, 'isPlayground', 'IsPlayground'),
            'No'
          ),
          playgroundArea: Number(
            pickVal(raw, 'playgroundArea', 'PlaygroundArea') ?? 0
          ),
          playgroundDistance: Number(
            pickVal(raw, 'playgroundDistance', 'PlaygroundDistance') ?? 0
          ),
          ownerType:
            ownerTypeVal && Number(ownerTypeVal) > 0
              ? String(ownerTypeVal)
              : '',
          ownerName: String(pickVal(raw, 'ownerName', 'OwnerName') ?? ''),
          isOwnerhipDocAttached: toYesNo(
            pickVal(raw, 'isOwnerhipDocAttached', 'IsOwnerhipDocAttached'),
            'No'
          ),
          lessorName: String(pickVal(raw, 'lessorName', 'LessorName') ?? ''),
          address1: String(pickVal(raw, 'address1', 'Address1') ?? ''),
          address2: String(pickVal(raw, 'address2', 'Address2') ?? ''),
          address3: String(pickVal(raw, 'address3', 'Address3') ?? ''),
          lessorDistrict:
            districtVal && Number(districtVal) > 0 ? String(districtVal) : '',
          lessorZipCode: String(
            pickVal(raw, 'lessorZipCode', 'LessorZipCode') ?? ''
          ),
          lesseeName: String(pickVal(raw, 'lesseeName', 'LesseeName') ?? ''),
          isAuhorized: toYesNo(
            pickVal(raw, 'isAuhorized', 'IsAuhorized'),
            'No'
          ),
          isResolutionAttached: toYesNo(
            pickVal(raw, 'isResolutionAttached', 'IsResolutionAttached'),
            'No'
          ),
          khewat: String(pickVal(raw, 'khewat', 'Khewat') ?? ''),
          isOnePatch: toYesNo(pickVal(raw, 'isOnePatch', 'IsOnePatch'), 'Yes'),
          khasraNo: String(pickVal(raw, 'khasraNo', 'KhasraNo') ?? ''),
          noOfPatch: Number(pickVal(raw, 'noOfPatch', 'NoOfPatch') ?? 1),
          killa: String(pickVal(raw, 'killa', 'Killa') ?? ''),
          plotNo: String(pickVal(raw, 'plotNo', 'PlotNo') ?? ''),
          isSizraAttached: toYesNo(
            pickVal(raw, 'isSizraAttached', 'IsSizraAttached'),
            'No'
          ),
          isEaslyApproachable: toYesNo(
            pickVal(raw, 'isEaslyApproachable', 'IsEaslyApproachable'),
            'No'
          ),
        });
        setErrors({});
        setValidationBanner(null);
      }
    }, [activeSectionDetails, activeSectionHeadCode, resolvedHeadCode]);

    const handlePlaygroundChange = (val: string | null) => {
      const selected = val || 'No';
      setFieldValue('isPlayground', selected);
      if (selected === 'No') {
        setFieldValue('playgroundArea', 0);
        setFieldValue('playgroundDistance', 0);
      }
    };

    const handleOnePatchChange = (val: string | null) => {
      const selected = val || 'Yes';
      setFieldValue('isOnePatch', selected);
      if (selected === 'Yes') {
        setFieldValue('noOfPatch', 1);
        setFieldValue('isSizraAttached', 'No');
      }
    };

    const validateForm = (): boolean => {
      const nextErrors: LandDetailsErrors = {};

      if (!values.totalArea || Number(values.totalArea) <= 0) {
        nextErrors.totalArea = 'Total land area must be greater than 0';
      }

      if (!values.isPlayground) {
        nextErrors.isPlayground = 'Please select an option';
      }

      if (values.isPlayground === 'Yes') {
        if (!values.playgroundArea || Number(values.playgroundArea) <= 0) {
          nextErrors.playgroundArea =
            'Playground area is required when playground is Yes';
        }
        if (
          values.playgroundDistance === '' ||
          values.playgroundDistance === null ||
          values.playgroundDistance === undefined ||
          Number(values.playgroundDistance) <= 0
        ) {
          nextErrors.playgroundDistance =
            'Playground distance is required when playground is Yes';
        }
      }

      if (!values.ownerType) {
        nextErrors.ownerType = 'Please select ownership type';
      } else if (isLeasedSelected(values.ownerType)) {
        if (!values.lessorName.trim()) {
          nextErrors.lessorName = 'Lessor name is required';
        }
        if (!values.address1.trim()) {
          nextErrors.address1 = 'Address Line 1 is required';
        }
        if (!values.lessorDistrict) {
          nextErrors.lessorDistrict = 'District is required';
        }
        if (!values.lessorZipCode.trim()) {
          nextErrors.lessorZipCode = 'Postal/Zip Code is required';
        } else if (!/^\d{6}$/.test(values.lessorZipCode.trim())) {
          nextErrors.lessorZipCode = 'Enter a valid 6-digit PIN code';
        }
        if (!values.lesseeName.trim()) {
          nextErrors.lesseeName = 'Name of lessee is required';
        }
      } else {
        if (!values.ownerName.trim()) {
          nextErrors.ownerName = 'Owner name is required';
        }
      }

      if (!values.khewat.trim()) {
        nextErrors.khewat = 'Khewat is required';
      }
      if (!values.khasraNo.trim()) {
        nextErrors.khasraNo = 'Khasra no. is required';
      }
      if (!values.killa.trim()) {
        nextErrors.killa = 'Killa is required';
      }

      if (
        values.isOnePatch === 'No' &&
        (!values.noOfPatch || Number(values.noOfPatch) <= 1)
      ) {
        nextErrors.noOfPatch = 'Number of patches must be greater than 1';
      }

      setErrors(nextErrors);

      if (Object.keys(nextErrors).length > 0) {
        setValidationBanner('Please fill all required fields correctly.');
        return false;
      }

      setValidationBanner(null);
      return true;
    };

    // Exposed to parent EstablishmentAndUpgradation via ref
    useImperativeHandle(ref, () => ({
      submitForm: async (): Promise<boolean> => {
        setValidationBanner(null);
        setLocalSuccessMsg(null);
        dispatch(resetSaveLandDetailsStatus());

        if (!validateForm()) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return false;
        }

        const leased = isLeasedSelected(values.ownerType);

        const payload: SaveLandDetailsPayload = {
          appId: activeAppId,
          totalArea: Number(values.totalArea || 0),
          isPlayground: values.isPlayground === 'Yes',
          playgroundArea:
            values.isPlayground === 'Yes'
              ? Number(values.playgroundArea || 0)
              : 0,
          playgroundDistance:
            values.isPlayground === 'Yes'
              ? Number(values.playgroundDistance || 0)
              : 0,
          ownerType: Number(values.ownerType || 0),
          ownerName: !leased ? values.ownerName.trim() : '',
          isOwnerhipDocAttached:
            !leased && values.isOwnerhipDocAttached === 'Yes',
          lessorName: leased ? values.lessorName.trim() : '',
          address1: leased ? values.address1.trim() : '',
          address2: leased ? values.address2.trim() : '',
          address3: leased ? values.address3.trim() : '',
          country: 1,
          lessorState: 6,
          lessorDistrict: leased ? Number(values.lessorDistrict || 0) : 0,
          lessorZipCode: leased ? values.lessorZipCode.trim() : '',
          lesseeName: leased ? values.lesseeName.trim() : '',
          isAuhorized: leased ? values.isAuhorized === 'Yes' : false,
          isResolutionAttached: leased
            ? values.isResolutionAttached === 'Yes'
            : false,
          khewat: values.khewat.trim(),
          khasraNo: values.khasraNo.trim(),
          killa: values.killa.trim(),
          plotNo: values.plotNo.trim(),
          isOnePatch: values.isOnePatch === 'Yes',
          noOfPatch:
            values.isOnePatch === 'Yes' ? 1 : Number(values.noOfPatch || 1),
          isSizraAttached: values.isSizraAttached === 'Yes',
          isEaslyApproachable: values.isEaslyApproachable === 'Yes',
        };

        const resultAction = await dispatch(saveForm1LandDetails(payload));

        if (saveForm1LandDetails.fulfilled.match(resultAction)) {
          const responseObj = resultAction.payload as
            | Record<string, unknown>
            | undefined;

          if (
            responseObj &&
            typeof responseObj === 'object' &&
            responseObj.status === false
          ) {
            setValidationBanner(
              String(
                responseObj.message ||
                  responseObj.error ||
                  'Failed to save Land Details.'
              )
            );
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return false;
          }

          const apiSuccessText = String(
            responseObj?.message ||
              responseObj?.response ||
              saveLandDetailsSuccess ||
              'Land Details saved successfully!'
          );
          setLocalSuccessMsg(apiSuccessText);
          window.scrollTo({ top: 0, behavior: 'smooth' });

          // Pause briefly so the user sees the green success message before navigating to the next page
          await new Promise((resolve) => setTimeout(resolve, 900));
          return true;
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
        return false;
      },
      resetForm: () => {
        setValues({ ...INITIAL_VALUES });
        setErrors({});
        setValidationBanner(null);
        setLocalSuccessMsg(null);
        dispatch(resetSaveLandDetailsStatus());
      },
    }));

    const isBusy =
      loadingSectionDetails || loadingByKey.ownerTypes || savingLandDetails;

    const displayedError = validationBanner || saveLandDetailsError;
    const displayedSuccess = localSuccessMsg || saveLandDetailsSuccess;

    return (
      <Box pos="relative">
        <LoadingOverlay visible={isBusy} />
        <Stack gap="lg">
          {/* Heading */}
          <Stack gap={2}>
            <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
              Land Details
            </Title>
            <Text size="sm" c="dimmed">
              Refer to Rule-30 for land details
            </Text>
          </Stack>

          {(displayedError || displayedSuccess) && (
            <div ref={alertRef}>
              {displayedError && (
                <Alert
                  icon={<IconAlertCircle size={16} />}
                  color="red"
                  title="Error"
                  variant="light"
                  withCloseButton
                  onClose={() => {
                    setValidationBanner(null);
                    dispatch(resetSaveLandDetailsStatus());
                  }}
                >
                  {displayedError}
                </Alert>
              )}

              {displayedSuccess && !displayedError && (
                <Alert
                  icon={<IconCheck size={16} />}
                  color="green"
                  title="Success"
                  variant="light"
                  withCloseButton
                  onClose={() => {
                    setLocalSuccessMsg(null);
                    dispatch(resetSaveLandDetailsStatus());
                  }}
                >
                  {displayedSuccess}
                </Alert>
              )}
            </div>
          )}

          <Divider />

          {/* A. Area details */}
          <Stack gap="md">
            <FormSectionTitle letter="A" title="Area Details" />
            <NumberInput
              className="md:w-1/2"
              label="Total land area (in sq. ft.)"
              decimalScale={2}
              fixedDecimalScale
              hideControls
              withAsterisk
              min={0}
              value={values.totalArea}
              onChange={(val) => setFieldValue('totalArea', val)}
              error={errors.totalArea}
            />
            <Select
              label="In addition to above, these schools shall provide or make arrangement for adequate playground within a responsible distance according to the number of students"
              placeholder="Select"
              data={yesNoOptions}
              allowDeselect={false}
              withAsterisk
              value={values.isPlayground}
              onChange={handlePlaygroundChange}
              error={errors.isPlayground}
            />
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
              <NumberInput
                label="If yes, then area"
                hideControls
                withAsterisk={isPlaygroundEnabled}
                disabled={!isPlaygroundEnabled}
                min={0}
                decimalScale={2}
                value={values.playgroundArea}
                onChange={(val) => setFieldValue('playgroundArea', val)}
                error={errors.playgroundArea}
              />
              <NumberInput
                label="Distance"
                hideControls
                withAsterisk={isPlaygroundEnabled}
                disabled={!isPlaygroundEnabled}
                min={0}
                decimalScale={2}
                value={values.playgroundDistance}
                onChange={(val) => setFieldValue('playgroundDistance', val)}
                error={errors.playgroundDistance}
              />
            </SimpleGrid>
          </Stack>

          {/* B. Ownership details */}
          <Stack gap="md">
            <FormSectionTitle letter="B" title="Ownership Details" />
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
              <Select
                label="Ownership type"
                placeholder="Please select"
                data={ownershipOptions}
                withAsterisk
                value={values.ownerType || null}
                onChange={(val) => setFieldValue('ownerType', val || '')}
                error={errors.ownerType}
              />
            </SimpleGrid>

            {/* Non-leased Ownership Fields (e.g. Owned) */}
            {values.ownerType && !showLeasedSection && (
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                <TextInput
                  label="Owner Name"
                  placeholder="Enter Owner Name"
                  withAsterisk
                  value={values.ownerName}
                  onChange={(e) =>
                    setFieldValue('ownerName', e.currentTarget.value)
                  }
                  error={errors.ownerName}
                />
                <Select
                  label="Whether ownership document attached?"
                  placeholder="Select"
                  data={yesNoOptions}
                  allowDeselect={false}
                  withAsterisk
                  value={values.isOwnerhipDocAttached}
                  onChange={(val) =>
                    setFieldValue('isOwnerhipDocAttached', val || 'No')
                  }
                  error={errors.isOwnerhipDocAttached}
                />
              </SimpleGrid>
            )}

            {/* If 'Leased' selected from above dropdown, show Lessor & Lessee */}
            {showLeasedSection && (
              <Flex
                className="form-step__panel"
                direction={{ base: 'column', sm: 'row' }}
                gap="lg"
              >
                {/* a. Lessor details */}
                <Stack gap="sm" style={{ flex: 1, minWidth: 0 }}>
                  <SubTitle letter="a" title="Lessor Details" />
                  <TextInput
                    label="Name"
                    placeholder="Name"
                    withAsterisk
                    value={values.lessorName}
                    onChange={(e) =>
                      setFieldValue('lessorName', e.currentTarget.value)
                    }
                    error={errors.lessorName}
                  />
                  <TextInput
                    label="Address Line 1"
                    placeholder="Address Line 1"
                    withAsterisk
                    value={values.address1}
                    onChange={(e) =>
                      setFieldValue('address1', e.currentTarget.value)
                    }
                    error={errors.address1}
                  />
                  <TextInput
                    label="Address Line 2"
                    placeholder="Address Line 2"
                    value={values.address2}
                    onChange={(e) =>
                      setFieldValue('address2', e.currentTarget.value)
                    }
                  />
                  <TextInput
                    label="Address Line 3"
                    placeholder="Address Line 3"
                    value={values.address3}
                    onChange={(e) =>
                      setFieldValue('address3', e.currentTarget.value)
                    }
                  />
                  <Select
                    label="District"
                    placeholder="Select"
                    data={districtOptions}
                    searchable
                    withAsterisk
                    value={values.lessorDistrict || null}
                    onChange={(val) =>
                      setFieldValue('lessorDistrict', val || '')
                    }
                    error={errors.lessorDistrict}
                  />
                  <TextInput
                    label="Postal/Zip Code"
                    placeholder="Postal/Zip Code"
                    maxLength={6}
                    withAsterisk
                    value={values.lessorZipCode}
                    onChange={(e) =>
                      setFieldValue('lessorZipCode', e.currentTarget.value)
                    }
                    error={errors.lessorZipCode}
                  />
                </Stack>

                <Divider orientation="vertical" visibleFrom="sm" />
                <Divider hiddenFrom="sm" />

                {/* b. Lessee details */}
                <Stack gap="sm" style={{ flex: 1, minWidth: 0 }}>
                  <SubTitle letter="b" title="Lessee Details" />
                  <TextInput
                    label="Name of lessee (President or Secretary or Manager)"
                    placeholder="Name of lessee"
                    withAsterisk
                    value={values.lesseeName}
                    onChange={(e) =>
                      setFieldValue('lesseeName', e.currentTarget.value)
                    }
                    error={errors.lesseeName}
                  />
                  <Select
                    label="Whether authorized by the authority running the school?"
                    placeholder="Select"
                    data={yesNoOptions}
                    allowDeselect={false}
                    withAsterisk
                    value={values.isAuhorized}
                    onChange={(val) =>
                      setFieldValue('isAuhorized', val || 'No')
                    }
                    error={errors.isAuhorized}
                  />
                  <Select
                    label="Whether copy of resolution attached?"
                    placeholder="Select"
                    data={yesNoOptions}
                    allowDeselect={false}
                    withAsterisk
                    value={values.isResolutionAttached}
                    onChange={(val) =>
                      setFieldValue('isResolutionAttached', val || 'No')
                    }
                    error={errors.isResolutionAttached}
                  />
                </Stack>
              </Flex>
            )}
          </Stack>

          {/* C. Location of land */}
          <Stack gap="md">
            <FormSectionTitle letter="C" title="Location of Land" />
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
              <TextInput
                label="Khewat"
                placeholder="Khewat"
                withAsterisk
                value={values.khewat}
                onChange={(e) => setFieldValue('khewat', e.currentTarget.value)}
                error={errors.khewat}
              />
              <Select
                label="Whether land is in one patch?"
                placeholder="Select"
                data={yesNoOptions}
                allowDeselect={false}
                withAsterisk
                value={values.isOnePatch}
                onChange={handleOnePatchChange}
                error={errors.isOnePatch}
              />
              <TextInput
                label="Khasra no."
                placeholder="Khasra no."
                withAsterisk
                value={values.khasraNo}
                onChange={(e) =>
                  setFieldValue('khasraNo', e.currentTarget.value)
                }
                error={errors.khasraNo}
              />
              <NumberInput
                label="No. of patches"
                placeholder="No. of patches"
                hideControls
                min={1}
                disabled={!isMultiplePatches}
                withAsterisk={isMultiplePatches}
                value={values.noOfPatch}
                onChange={(val) => setFieldValue('noOfPatch', val)}
                error={errors.noOfPatch}
              />
              <TextInput
                label="Killa"
                placeholder="Killa"
                withAsterisk
                value={values.killa}
                onChange={(e) => setFieldValue('killa', e.currentTarget.value)}
                error={errors.killa}
              />
              <TextInput
                label="Plot no."
                placeholder="Plot no."
                value={values.plotNo}
                onChange={(e) => setFieldValue('plotNo', e.currentTarget.value)}
              />
            </SimpleGrid>

            {/* Long questions: question on the left, Yes/No on the right */}
            <Stack gap="sm" className="form-step__panel">
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justify="space-between"
                align={{ base: 'stretch', sm: 'center' }}
                gap="sm"
              >
                <Text
                  component="label"
                  htmlFor="land-sizra-attached"
                  size="sm"
                  fw={600}
                >
                  If more than one patch, sizra of land duly countersigned by
                  the Tehsildar be attached?{' '}
                  {isMultiplePatches && (
                    <Text component="span" c="red">
                      *
                    </Text>
                  )}
                </Text>
                <Select
                  id="land-sizra-attached"
                  w={{ base: '100%', sm: 140 }}
                  style={{ flexShrink: 0 }}
                  data={yesNoOptions}
                  allowDeselect={false}
                  disabled={!isMultiplePatches}
                  value={values.isSizraAttached}
                  onChange={(val) =>
                    setFieldValue('isSizraAttached', val || 'No')
                  }
                />
              </Flex>

              <Divider />

              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justify="space-between"
                align={{ base: 'stretch', sm: 'center' }}
                gap="sm"
              >
                <Text
                  component="label"
                  htmlFor="land-suitable"
                  size="sm"
                  fw={600}
                >
                  Whether pieces of land adjacent & easily approachable and
                  functionally suitable?{' '}
                  <Text component="span" c="red">
                    *
                  </Text>
                </Text>
                <Select
                  id="land-suitable"
                  w={{ base: '100%', sm: 140 }}
                  style={{ flexShrink: 0 }}
                  data={yesNoOptions}
                  allowDeselect={false}
                  value={values.isEaslyApproachable}
                  onChange={(val) =>
                    setFieldValue('isEaslyApproachable', val || 'No')
                  }
                />
              </Flex>
            </Stack>
          </Stack>
        </Stack>
      </Box>
    );
  }
);

LandDetails.displayName = 'LandDetails';

export default LandDetails;