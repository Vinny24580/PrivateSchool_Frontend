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
  Box,
  Checkbox,
  Divider,
  Group,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconCalendar, IconAlertCircle, IconCheck } from '@tabler/icons-react';
import { DatePickerInput } from '@mantine/dates';
import { streamData, toSelectOptions } from '../../data/options';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import { fetchDistricts } from '../../../../redux/auth/authSlice';
import {
  fetchForm1Master,
  saveForm1GeneralDetails,
  resetSaveGeneralDetailsStatus,
} from '../../../../redux/form1/form1Slice';
import { SaveGeneralDetailsPayload } from '../../../../redux/form1/form1Types';

export interface GeneralInfoFormValues {
  applicationTypeId: string | null;
  districtId: string | null;
  schoolName: string;
  schoolStageId: string | null;
  classRangeId: string | null;
  orderNo: string;
  orderDate: Date | null;
  streams: string[];
  grantAuthorityId: string | null;
  areaTypeId: string | null;
  plotNo: string;
  address: string;
  sectorMohalla: string;
  cityTownVillage: string;
  cdBlock: string;
  assemblyConstituency: string;
  telephoneNo: string | null;
  mobileNo: string;
  emailAddress: string;
  schoolTypeId: string | null;
  approxStudents: number | string;
  affiliatingBoardId: string | null;
  curriculum1To8: string | null;
  curriculum9To10: string | null;
  curriculum11To12: string | null;
  curriculum1To12: string | null;
  curriculum1To10: string | null;
  moiId: string | null;
  residentialDayId: string | null;
  minoritySchoolId: string | null;
}

export interface GeneralInformationRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

type FormErrors = Partial<Record<keyof GeneralInfoFormValues, string>>;

interface GenInfoApiResponse {
  AppId?: number;
  PriSchoolEstbType?: number;
  NameOfSchool?: string;
  Stage?: number;
  ClassRangeId?: number;
  Streams?: string | null;
  ProvisionalRecoGrantBy?: number;
  ProvisionalRecoOrderNo?: string | null;
  ProvisionalRecoOrderDate?: string | null;
  CdBlock?: string | null;
  AssembConstituency?: string;
  Mobile?: string;
  TeleNum?: string | null;
  Email?: string;
  Address?: string;
  SectorMohalla?: string;
  CityTownVillage?: string | null;
  AreaType?: number;
  AreaPlotNo?: string;
  DistrictLgdId?: number;
  TypeOfSchool?: number;
  NoOfStudents?: number;
  CurriType_Class_1_8?: number;
  CurriType_Class_9_10?: number;
  CurriType_Class_9_12?: number;
  CurriType_Class_1_12?: number;
  CurriType_Class_1_10?: number;
  AffiliatingBoard?: number;
  Moi?: number;
  IsSchoolDayOrResidential?: number;
  IsSchoolUnderMinority?: number;
}

const initialFormState: GeneralInfoFormValues = {
  applicationTypeId: null,
  districtId: null,
  schoolName: '',
  schoolStageId: null,
  classRangeId: null,
  orderNo: '',
  orderDate: null,
  streams: [],
  grantAuthorityId: null,
  areaTypeId: null,
  plotNo: '',
  address: '',
  sectorMohalla: '',
  cityTownVillage: '',
  cdBlock: '',
  assemblyConstituency: '',
  telephoneNo: '',
  mobileNo: '',
  emailAddress: '',
  schoolTypeId: null,
  approxStudents: '',
  affiliatingBoardId: null,
  curriculum1To8: null,
  curriculum9To10: null,
  curriculum11To12: null,
  curriculum1To12: null,
  curriculum1To10: null,
  moiId: null,
  residentialDayId: null,
  minoritySchoolId: null,
};

export const GeneralInformation = forwardRef<GeneralInformationRef>(
  function GeneralInformation(_, ref) {
    const dispatch = useAppDispatch();
    const alertRef = useRef<HTMLDivElement | null>(null);

    const {
      applicationTypes,
      schoolStages,
      grantAuthorities,
      schoolTypes,
      affiliatingBoards,
      areaTypes,
      moiList,
      schoolResidentialDays,
      classRanges,
      extendedYesNo,
      loading,
      saveGeneralDetailsError,
      savedAppId,
      activeSectionHeadCode,
      activeSectionDetails,
    } = useAppSelector((state) => state.form1);

    const { districts } = useAppSelector((state) => state.auth);

    const [formData, setFormData] =
      useState<GeneralInfoFormValues>(initialFormState);
    const [errors, setErrors] = useState<FormErrors>({});
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [localError, setLocalError] = useState<string | null>(null);

    const isSrSec = Number(formData.schoolStageId) === 4;

    useEffect(() => {
      dispatch(fetchForm1Master());
      dispatch(fetchDistricts(Number(6)));

      return () => {
        dispatch(resetSaveGeneralDetailsStatus());
      };
    }, [dispatch]);

    // Scroll alert into view whenever a success or error banner appears
    useEffect(() => {
      if (successMessage || localError || saveGeneralDetailsError) {
        requestAnimationFrame(() => {
          alertRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        });
      }
    }, [successMessage, localError, saveGeneralDetailsError]);

    // Pre-fill form when GenInfo section details arrive from GetForm1SectionDetails
    useEffect(() => {
      if (
        activeSectionHeadCode === 'GenInfo' &&
        activeSectionDetails &&
        typeof activeSectionDetails === 'object'
      ) {
        const data = activeSectionDetails as GenInfoApiResponse;

        const parsedStreams =
          typeof data.Streams === 'string' && data.Streams.trim() !== ''
            ? data.Streams.split(',')
                .map((id) => id.trim())
                .filter(Boolean)
            : [];

        setFormData({
          applicationTypeId:
            data.PriSchoolEstbType != null
              ? String(data.PriSchoolEstbType)
              : null,
          districtId:
            data.DistrictLgdId != null ? String(data.DistrictLgdId) : null,
          schoolName: data.NameOfSchool ?? '',
          schoolStageId: data.Stage != null ? String(data.Stage) : null,
          classRangeId:
            data.ClassRangeId != null ? String(data.ClassRangeId) : null,
          orderNo: data.ProvisionalRecoOrderNo ?? '',
          orderDate: data.ProvisionalRecoOrderDate
            ? new Date(data.ProvisionalRecoOrderDate)
            : null,
          streams: parsedStreams,
          grantAuthorityId:
            data.ProvisionalRecoGrantBy != null
              ? String(data.ProvisionalRecoGrantBy)
              : null,
          areaTypeId: data.AreaType != null ? String(data.AreaType) : null,
          plotNo: data.AreaPlotNo ?? '',
          address: data.Address ?? '',
          sectorMohalla: data.SectorMohalla ?? '',
          cityTownVillage: data.CityTownVillage ?? '',
          cdBlock: data.CdBlock ?? '',
          assemblyConstituency: data.AssembConstituency ?? '',
          telephoneNo: data.TeleNum ?? '',
          mobileNo: data.Mobile ?? '',
          emailAddress: data.Email ?? '',
          schoolTypeId:
            data.TypeOfSchool != null ? String(data.TypeOfSchool) : null,
          approxStudents: data.NoOfStudents != null ? data.NoOfStudents : '',
          affiliatingBoardId:
            data.AffiliatingBoard != null
              ? String(data.AffiliatingBoard)
              : null,
          curriculum1To8:
            data.CurriType_Class_1_8 != null
              ? String(data.CurriType_Class_1_8)
              : null,
          curriculum9To10:
            data.CurriType_Class_9_10 != null
              ? String(data.CurriType_Class_9_10)
              : null,
          curriculum11To12:
            data.CurriType_Class_9_12 != null
              ? String(data.CurriType_Class_9_12)
              : null,
          curriculum1To12:
            data.CurriType_Class_1_12 != null
              ? String(data.CurriType_Class_1_12)
              : null,
          curriculum1To10:
            data.CurriType_Class_1_10 != null
              ? String(data.CurriType_Class_1_10)
              : null,
          moiId: data.Moi != null ? String(data.Moi) : null,
          residentialDayId:
            data.IsSchoolDayOrResidential != null
              ? String(data.IsSchoolDayOrResidential)
              : null,
          minoritySchoolId:
            data.IsSchoolUnderMinority != null
              ? String(data.IsSchoolUnderMinority)
              : null,
        });
        setErrors({});
      }
    }, [activeSectionHeadCode, activeSectionDetails]);

    const formatDateForApi = (date: Date | null): string => {
      if (!date) return '';
      const d = new Date(date);
      if (Number.isNaN(d.getTime())) return '';
      return d.toISOString().split('T')[0];
    };

    const validateForm = (): boolean => {
      const newErrors: FormErrors = {};

      if (!formData.applicationTypeId) {
        newErrors.applicationTypeId = 'Application Type is required';
      }
      if (!formData.districtId) {
        newErrors.districtId = 'District is required';
      }
      if (!formData.schoolName.trim()) {
        newErrors.schoolName = 'School Name is required';
      }
      if (!formData.schoolStageId) {
        newErrors.schoolStageId = 'Stage is required';
      }
      if (!formData.classRangeId) {
        newErrors.classRangeId = 'Classes Applied for is required';
      }
      if (!formData.orderDate) {
        newErrors.orderDate = 'Order Date is required';
      }
      if (isSrSec && formData.streams.length === 0) {
        newErrors.streams =
          'Please select at least one stream for Senior Secondary stage';
      }
      if (!formData.grantAuthorityId) {
        newErrors.grantAuthorityId = 'Recognition authority is required';
      }
      if (!formData.areaTypeId) {
        newErrors.areaTypeId = 'Area Type is required';
      }
      if (!formData.plotNo.trim()) {
        newErrors.plotNo = 'Plot No. is required';
      }
      if (!formData.address.trim()) {
        newErrors.address = 'Address is required';
      }
      if (!formData.sectorMohalla.trim()) {
        newErrors.sectorMohalla = 'Sector / Mohalla is required';
      }
      if (!formData.cityTownVillage.trim()) {
        newErrors.cityTownVillage = 'Town / Village is required';
      }
      if (!formData.cdBlock.trim()) {
        newErrors.cdBlock = 'Block is required';
      }
      if (!formData.assemblyConstituency.trim()) {
        newErrors.assemblyConstituency = 'Assembly Constituency is required';
      }

      const cleanMobile = formData.mobileNo.trim();
      if (!cleanMobile) {
        newErrors.mobileNo = 'Mobile No. is required';
      } else if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
        newErrors.mobileNo = 'Enter a valid 10-digit mobile number';
      }

      const cleanEmail = formData.emailAddress.trim();
      if (!cleanEmail) {
        newErrors.emailAddress = 'Email Address is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        newErrors.emailAddress = 'Enter a valid email address';
      }

      if (!formData.schoolTypeId) {
        newErrors.schoolTypeId = 'Type of school is required';
      }
      if (
        formData.approxStudents === '' ||
        formData.approxStudents === null ||
        Number(formData.approxStudents) <= 0
      ) {
        newErrors.approxStudents =
          'Approximate no. of students must be greater than 0';
      }
      if (!formData.affiliatingBoardId) {
        newErrors.affiliatingBoardId = 'Affiliating board is required';
      }

      if (!formData.curriculum1To8) {
        newErrors.curriculum1To8 = 'Curriculum Type (Class 1 to 8) is required';
      }
      if (!formData.curriculum9To10) {
        newErrors.curriculum9To10 =
          'Curriculum Type (Class 9 to 10) is required';
      }
      if (!formData.curriculum11To12) {
        newErrors.curriculum11To12 =
          'Curriculum Type (Class 9 to 12) is required';
      }
      if (!formData.curriculum1To12) {
        newErrors.curriculum1To12 =
          'Curriculum Type (Class 1 to 12) is required';
      }
      if (!formData.curriculum1To10) {
        newErrors.curriculum1To10 =
          'Curriculum Type (Class 1 to 10) is required';
      }

      if (!formData.moiId) {
        newErrors.moiId = 'Medium of instructions is required';
      }
      if (!formData.residentialDayId) {
        newErrors.residentialDayId = 'Residential / day scholar is required';
      }
      if (!formData.minoritySchoolId) {
        newErrors.minoritySchoolId = 'Minority school selection is required';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    useImperativeHandle(ref, () => ({
      submitForm: async () => {
        setSuccessMessage(null);
        setLocalError(null);
        dispatch(resetSaveGeneralDetailsStatus());

        const isValid = validateForm();
        if (!isValid) {
          setLocalError(
            'Please fix the highlighted validation errors before proceeding.'
          );
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return false;
        }

        const payload: SaveGeneralDetailsPayload = {
          appId: savedAppId ?? 0,
          priSchoolEstbType: Number(formData.applicationTypeId) || 0,
          nameOfSchool: formData.schoolName.trim(),
          stage: Number(formData.schoolStageId) || 0,
          classRangeId: Number(formData.classRangeId) || 0,
          streams: isSrSec ? formData.streams.join(',') : '',
          provisionalRecoGrantBy: Number(formData.grantAuthorityId) || 0,
          provisionalRecoOrderNo: formData.orderNo.trim() || null,
          provisionalRecoOrderDate: formatDateForApi(formData.orderDate),
          cdBlock: formData.cdBlock.trim() || null,
          assembConstituency: formData.assemblyConstituency.trim(),
          mobile: formData.mobileNo.trim(),
          teleNum: formData.telephoneNo ? formData.telephoneNo.trim() : null,
          email: formData.emailAddress.trim(),
          address: formData.address.trim(),
          sectorMohalla: formData.sectorMohalla.trim(),
          cityTownVillage: formData.cityTownVillage.trim() || null,
          areaType: Number(formData.areaTypeId) || 0,
          areaPlotNo: formData.plotNo.trim(),
          districtLgdId: Number(formData.districtId) || 0,
          typeOfSchool: Number(formData.schoolTypeId) || 0,
          noOfStudents: Number(formData.approxStudents) || 0,
          curriType_Class_1_8: Number(formData.curriculum1To8) || 0,
          curriType_Class_9_10: Number(formData.curriculum9To10) || 0,
          curriType_Class_9_12: Number(formData.curriculum11To12) || 0,
          curriType_Class_1_12: Number(formData.curriculum1To12) || 0,
          curriType_Class_1_10: Number(formData.curriculum1To10) || 0,
          affiliatingBoard: Number(formData.affiliatingBoardId) || 0,
          moi: Number(formData.moiId) || 0,
          isSchoolDayOrResidential: Number(formData.residentialDayId) || 0,
          isSchoolUnderMinority: Number(formData.minoritySchoolId) || 0,
        };

        const resultAction = await dispatch(saveForm1GeneralDetails(payload));

        if (saveForm1GeneralDetails.fulfilled.match(resultAction)) {
          const responseObj = resultAction.payload as
            | Record<string, unknown>
            | undefined;

          if (
            responseObj &&
            typeof responseObj === 'object' &&
            responseObj.status === false
          ) {
            setLocalError(
              String(
                responseObj.message ||
                  responseObj.error ||
                  'Failed to save General Information.'
              )
            );
            return false;
          }

          const apiSuccessText = String(
            responseObj?.message ||
              responseObj?.response ||
              'General Information saved successfully!'
          );
          setSuccessMessage(apiSuccessText);
          window.scrollTo({ top: 0, behavior: 'smooth' });

          // Pause briefly so the user sees the green success Alert before moving to the next page
          await new Promise((resolve) => setTimeout(resolve, 900));
          return true;
        }

        return false;
      },
      resetForm: () => {
        setFormData(initialFormState);
        setErrors({});
        setSuccessMessage(null);
        setLocalError(null);
        dispatch(resetSaveGeneralDetailsStatus());
      },
    }));

    const applicationTypeOptions = useMemo(
      () => toSelectOptions(applicationTypes),
      [applicationTypes]
    );
    const districtOptions = useMemo(
      () => toSelectOptions(districts),
      [districts]
    );
    const stageOptions = useMemo(
      () => toSelectOptions(schoolStages),
      [schoolStages]
    );

    const classRangeOptions = useMemo(() => {
      const stageId = Number(formData.schoolStageId);
      const filteredList = classRanges.filter((item) => {
        if (stageId === 1) return item.id === 1;
        if (stageId === 2) return item.id === 2 || item.id === 3;
        if (stageId === 3) return item.id === 4 || item.id === 7;
        if (stageId === 4)
          return item.id === 5 || item.id === 6 || item.id === 8;
        return false;
      });
      return toSelectOptions(filteredList);
    }, [classRanges, formData.schoolStageId]);

    const recognitionAuthorityOptions = useMemo(
      () => toSelectOptions(grantAuthorities),
      [grantAuthorities]
    );
    const areaTypeOptions = useMemo(
      () => toSelectOptions(areaTypes),
      [areaTypes]
    );
    const schoolTypeOptions = useMemo(
      () => toSelectOptions(schoolTypes),
      [schoolTypes]
    );
    const affiliatingBoardOptions = useMemo(
      () => toSelectOptions(affiliatingBoards),
      [affiliatingBoards]
    );
    const mediumOptions = useMemo(() => toSelectOptions(moiList), [moiList]);
    const residentialTypeOptions = useMemo(
      () => toSelectOptions(schoolResidentialDays),
      [schoolResidentialDays]
    );
    const yesNoOptions = useMemo(
      () => toSelectOptions(extendedYesNo),
      [extendedYesNo]
    );

    const updateField = <K extends keyof GeneralInfoFormValues>(
      field: K,
      value: GeneralInfoFormValues[K]
    ) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));

      if (localError) setLocalError(null);

      if (errors[field]) {
        setErrors((prev) => {
          const updated = { ...prev };
          delete updated[field];
          return updated;
        });
      }
    };

    const displayedError = localError || saveGeneralDetailsError;

    return (
      <Stack gap="lg">
        <Stack gap={2}>
          <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
            General Information
          </Title>
          <Text size="sm" c="dimmed">
            Basic details of the proposed school.
          </Text>
        </Stack>

        {(displayedError || successMessage) && (
          <div ref={alertRef}>
            {displayedError && (
              <Alert
                icon={<IconAlertCircle size={16} />}
                title="Error"
                color="red"
                variant="light"
                withCloseButton
                onClose={() => {
                  setLocalError(null);
                  dispatch(resetSaveGeneralDetailsStatus());
                }}
              >
                {displayedError}
              </Alert>
            )}

            {successMessage && !displayedError && (
              <Alert
                icon={<IconCheck size={16} />}
                title="Success"
                color="green"
                variant="light"
                withCloseButton
                onClose={() => setSuccessMessage(null)}
              >
                {successMessage}
              </Alert>
            )}
          </div>
        )}

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <Select
            label="Application Type"
            placeholder={loading ? 'Loading...' : 'Select Application Type'}
            data={applicationTypeOptions}
            value={formData.applicationTypeId}
            onChange={(val) => updateField('applicationTypeId', val)}
            error={errors.applicationTypeId}
            disabled={loading}
            withAsterisk
          />
          <Select
            label="District"
            placeholder="Select district"
            data={districtOptions}
            value={formData.districtId}
            onChange={(val) => updateField('districtId', val)}
            error={errors.districtId}
            withAsterisk
          />
        </SimpleGrid>

        <Stack gap={6}>
          <Title fz={{ base: 16, lg: 18 }} className="form-step__title">
            Details of proposed school
          </Title>
          <Divider />
        </Stack>

        {/* A. General */}
        <Stack gap="md">
          <FormSectionTitle letter="A" title="General" />
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <TextInput
              label="School Name"
              placeholder="School Name"
              value={formData.schoolName}
              onChange={(e) => updateField('schoolName', e.currentTarget.value)}
              error={errors.schoolName}
              withAsterisk
            />
            <Select
              label="Stage for which permission / upgradation is applied"
              placeholder={loading ? 'Loading...' : 'Select Stage'}
              data={stageOptions}
              value={formData.schoolStageId}
              onChange={(val) => {
                const stageVal = val || '';
                updateField('schoolStageId', stageVal);
                updateField('classRangeId', null);
                if (Number(stageVal) !== 4) {
                  updateField('streams', []);
                }
              }}
              error={errors.schoolStageId}
              disabled={loading}
              withAsterisk
            />
            <Select
              label="Classes Applied for"
              placeholder={loading ? 'Loading...' : 'Select Class Range'}
              data={formData.schoolStageId ? classRangeOptions : []}
              value={formData.classRangeId}
              onChange={(val) => updateField('classRangeId', val)}
              error={errors.classRangeId}
              disabled={loading}
              withAsterisk
            />
            <DatePickerInput
              label="Order Date"
              placeholder="Select Date"
              valueFormat="DD/MM/YYYY"
              rightSection={<IconCalendar size={16} />}
              value={formData.orderDate}
              onChange={(val) => updateField('orderDate', val)}
              error={errors.orderDate}
              withAsterisk
            />
          </SimpleGrid>

          <Checkbox.Group
            label="Senior Secondary stage: stream for which permission / upgradation is sought"
            withAsterisk={isSrSec}
            value={isSrSec ? formData.streams : []}
            error={errors.streams}
            onChange={(vals) => {
              if (isSrSec) {
                updateField('streams', vals);
              }
            }}
          >
            <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm" mt={6}>
              {streamData.map((stream) => (
                <Checkbox.Card
                  key={stream.id}
                  value={String(stream.id)}
                  disabled={!isSrSec}
                  className="form-step__choice"
                  style={{
                    opacity: isSrSec ? 1 : 0.5,
                    cursor: isSrSec ? 'pointer' : 'not-allowed',
                  }}
                >
                  <Group gap="xs" wrap="nowrap">
                    <Checkbox.Indicator color="blue.9" disabled={!isSrSec} />
                    <Text size="sm" fw={500}>
                      {stream.name}
                    </Text>
                  </Group>
                </Checkbox.Card>
              ))}
            </SimpleGrid>
          </Checkbox.Group>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Select
              label="For upgradation: permanent / provisional recognition granted by"
              placeholder={loading ? 'Loading...' : 'Select'}
              data={recognitionAuthorityOptions}
              value={formData.grantAuthorityId}
              onChange={(val) => updateField('grantAuthorityId', val)}
              error={errors.grantAuthorityId}
              disabled={loading}
              withAsterisk
            />
          </SimpleGrid>

          <Box className="form-step__note">
            <Text size="xs">
              Schools running in the state before 31.03.2007 as temporarily
              recognised are deemed permitted under this rule for recognition or
              upgradation.
            </Text>
          </Box>
        </Stack>

        {/* B. Location details */}
        <Stack gap="md">
          <FormSectionTitle letter="B" title="Location details" />
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Select
              label="Area Type"
              placeholder={loading ? 'Loading...' : 'Select'}
              data={areaTypeOptions}
              value={formData.areaTypeId}
              onChange={(val) => updateField('areaTypeId', val)}
              error={errors.areaTypeId}
              disabled={loading}
              withAsterisk
            />
            <TextInput
              label="Plot No."
              placeholder="Plot No."
              value={formData.plotNo}
              onChange={(e) => updateField('plotNo', e.currentTarget.value)}
              error={errors.plotNo}
              withAsterisk
            />
            <TextInput
              label="Address"
              placeholder="Address"
              value={formData.address}
              onChange={(e) => updateField('address', e.currentTarget.value)}
              error={errors.address}
              withAsterisk
            />
            <TextInput
              label="Sector / Mohalla"
              placeholder="Sector / Mohalla"
              value={formData.sectorMohalla}
              onChange={(e) =>
                updateField('sectorMohalla', e.currentTarget.value)
              }
              error={errors.sectorMohalla}
              withAsterisk
            />
            <TextInput
              label="City / Town / Village"
              placeholder="City / Town / Village"
              value={formData.cityTownVillage}
              onChange={(e) =>
                updateField('cityTownVillage', e.currentTarget.value)
              }
              error={errors.cityTownVillage}
              withAsterisk
            />
            <TextInput
              label="CD Block"
              placeholder="CD Block"
              value={formData.cdBlock}
              onChange={(e) => updateField('cdBlock', e.currentTarget.value)}
              error={errors.cdBlock}
              withAsterisk
            />
            <TextInput
              label="Assembly Constituency"
              placeholder="Assembly Constituency"
              value={formData.assemblyConstituency}
              onChange={(e) =>
                updateField('assemblyConstituency', e.currentTarget.value)
              }
              error={errors.assemblyConstituency}
              withAsterisk
            />
            <TextInput
              label="Telephone no. with STD code"
              placeholder="Telephone No."
              value={formData.telephoneNo ?? ''}
              onChange={(e) =>
                updateField('telephoneNo', e.currentTarget.value)
              }
              error={errors.telephoneNo}
            />
            <TextInput
              label="Mobile No."
              placeholder="10-digit Mobile No."
              maxLength={10}
              value={formData.mobileNo}
              onChange={(e) => {
                const digitsOnly = e.currentTarget.value.replace(/\D/g, '');
                updateField('mobileNo', digitsOnly);
              }}
              error={errors.mobileNo}
              withAsterisk
            />
            <TextInput
              label="Email Address"
              placeholder="Email Address"
              value={formData.emailAddress}
              onChange={(e) =>
                updateField('emailAddress', e.currentTarget.value)
              }
              error={errors.emailAddress}
              withAsterisk
            />
          </SimpleGrid>
        </Stack>

        {/* C. Type of school / curriculum */}
        <Stack gap="md">
          <FormSectionTitle letter="C" title="Type of school / curriculum" />
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Select
              label="Type of school"
              placeholder={loading ? 'Loading...' : 'Select'}
              data={schoolTypeOptions}
              value={formData.schoolTypeId}
              onChange={(val) => updateField('schoolTypeId', val)}
              error={errors.schoolTypeId}
              disabled={loading}
              withAsterisk
            />
            <NumberInput
              label="Approximate no. of students to be admitted"
              placeholder="Enter number of students"
              min={1}
              value={formData.approxStudents}
              onChange={(val) => updateField('approxStudents', val)}
              error={errors.approxStudents}
              withAsterisk
            />
            <Select
              label="Affiliating board"
              placeholder={loading ? 'Loading...' : 'Select'}
              data={affiliatingBoardOptions}
              value={formData.affiliatingBoardId}
              onChange={(val) => updateField('affiliatingBoardId', val)}
              error={errors.affiliatingBoardId}
              disabled={loading}
              withAsterisk
            />
          </SimpleGrid>

          <Box className="form-step__panel">
            <Stack gap="sm">
              <Text size="sm" fw={600}>
                Curriculum{' '}
                <Text span c="red" inherit>
                  *
                </Text>
              </Text>
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                <Select
                  label="Curriculum Type (Class 1 to 8)"
                  placeholder={loading ? 'Loading...' : 'Select'}
                  data={affiliatingBoardOptions}
                  value={formData.curriculum1To8}
                  onChange={(val) => updateField('curriculum1To8', val)}
                  error={errors.curriculum1To8}
                  disabled={loading}
                  withAsterisk
                />
                <Select
                  label="Curriculum Type (Class 9 to 10)"
                  placeholder={loading ? 'Loading...' : 'Select'}
                  data={affiliatingBoardOptions}
                  value={formData.curriculum9To10}
                  onChange={(val) => updateField('curriculum9To10', val)}
                  error={errors.curriculum9To10}
                  disabled={loading}
                  withAsterisk
                />
                <Select
                  label="Curriculum Type (Class 9 to 12)"
                  placeholder={loading ? 'Loading...' : 'Select'}
                  data={affiliatingBoardOptions}
                  value={formData.curriculum11To12}
                  onChange={(val) => updateField('curriculum11To12', val)}
                  error={errors.curriculum11To12}
                  disabled={loading}
                  withAsterisk
                />
                <Select
                  label="Curriculum Type (Class 1 to 12)"
                  placeholder={loading ? 'Loading...' : 'Select'}
                  data={affiliatingBoardOptions}
                  value={formData.curriculum1To12}
                  onChange={(val) => updateField('curriculum1To12', val)}
                  error={errors.curriculum1To12}
                  disabled={loading}
                  withAsterisk
                />
                <Select
                  label="Curriculum Type (Class 1 to 10)"
                  placeholder={loading ? 'Loading...' : 'Select'}
                  data={affiliatingBoardOptions}
                  value={formData.curriculum1To10}
                  onChange={(val) => updateField('curriculum1To10', val)}
                  error={errors.curriculum1To10}
                  disabled={loading}
                  withAsterisk
                />
              </SimpleGrid>
            </Stack>
          </Box>

          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
            <Select
              label="Medium of instructions"
              placeholder={loading ? 'Loading...' : 'Select'}
              data={mediumOptions}
              value={formData.moiId}
              onChange={(val) => updateField('moiId', val)}
              error={errors.moiId}
              disabled={loading}
              withAsterisk
            />
            <Select
              label="Residential / day scholar"
              placeholder={loading ? 'Loading...' : 'Select'}
              data={residentialTypeOptions}
              value={formData.residentialDayId}
              onChange={(val) => updateField('residentialDayId', val)}
              error={errors.residentialDayId}
              disabled={loading}
              withAsterisk
            />
            <Select
              label="Applying for a minority school"
              placeholder={loading ? 'Loading...' : 'Select'}
              data={yesNoOptions}
              value={formData.minoritySchoolId}
              onChange={(val) => updateField('minoritySchoolId', val)}
              error={errors.minoritySchoolId}
              disabled={loading}
              withAsterisk
            />
          </SimpleGrid>
        </Stack>
      </Stack>
    );
  }
);

export default GeneralInformation;
