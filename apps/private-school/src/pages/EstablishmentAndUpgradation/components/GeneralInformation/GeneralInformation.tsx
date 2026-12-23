import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Divider,
  Group,
  NumberInput,
  Radio,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';
import { DatePickerInput } from '@mantine/dates';
import { streamData, toSelectOptions } from '../../data/options';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import { fetchAllForm1Masters } from '../../../../redux/form1/form1Slice';
import { fetchDistricts } from '../../../../redux/auth/authSlice';

export interface GeneralInfoFormValues {
  applicationTypeId: string | null;
  districtId: string | null;
  schoolName: string;
  schoolStageId: string | null;
  classRangeId: string | null;
  orderDate: Date | null;
  stream: string;
  grantAuthorityId: string | null;
  areaTypeId: string | null;
  plotNo: string;
  address: string;
  sectorMohalla: string;
  assemblyConstituency: string;
  telephoneNo: string;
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

/* Step 1 of Form-I: General information */
export function GeneralInformation() {
  const dispatch = useAppDispatch();

  // 1. Redux store se sabhi master APIs ka data aur loading state lein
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
    applicationTypesLoading,
    schoolStagesLoading,
    grantAuthoritiesLoading,
    schoolTypesLoading,
    affiliatingBoardsLoading,
    areaTypesLoading,
    moiLoading,
    schoolResidentialDaysLoading,
    classRangesLoading,
    extendedYesNoLoading,
  } = useAppSelector((state) => state.form1);
  const { districts } = useAppSelector((state) => state.auth);

  // 2. Sabhi form fields ki controlled state
  const [formData, setFormData] = useState<GeneralInfoFormValues>({
    applicationTypeId: null,
    districtId: null,
    schoolName: '',
    schoolStageId: null,
    classRangeId: null,
    orderDate: null,
    stream: '2',
    grantAuthorityId: null,
    areaTypeId: null,
    plotNo: '',
    address: '',
    sectorMohalla: '',
    assemblyConstituency: '',
    telephoneNo: '',
    mobileNo: '',
    emailAddress: '',
    schoolTypeId: null,
    approxStudents: 0,
    affiliatingBoardId: null,
    curriculum1To8: null,
    curriculum9To10: null,
    curriculum11To12: null,
    curriculum1To12: null,
    curriculum1To10: null,
    moiId: null,
    residentialDayId: null,
    minoritySchoolId: null,
  });

  // 3. Component load hote hi APIs fetch karein (agar store mein pehle se hain to cache se mil jayengi)
  useEffect(() => {
    dispatch(fetchAllForm1Masters());
    dispatch(fetchDistricts(Number(6)));
  }, [dispatch]);

  // 4. Redux arrays ko Mantine Select options [{ value, label }] mein convert karein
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
  const classRangeOptions = useMemo(
    () => toSelectOptions(classRanges),
    [classRanges]
  );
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

  // Generic field updater helper
  const updateField = <K extends keyof GeneralInfoFormValues>(
    field: K,
    value: GeneralInfoFormValues[K]
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
          General Information
        </Title>
        <Text size="sm" c="dimmed">
          Basic details of the proposed school.
        </Text>
      </Stack>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <Select
          label="Application Type"
          placeholder={
            applicationTypesLoading ? 'Loading...' : 'Select Application Type'
          }
          data={applicationTypeOptions}
          value={formData.applicationTypeId}
          onChange={(val) => updateField('applicationTypeId', val)}
          disabled={applicationTypesLoading}
          withAsterisk
        />
        <Select
          label="District"
          placeholder="Select district"
          data={districtOptions}
          value={formData.districtId}
          onChange={(val) => updateField('districtId', val)}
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
            withAsterisk
          />
          <Select
            label="Stage for which permission / upgradation is applied"
            placeholder={schoolStagesLoading ? 'Loading...' : 'Select Stage'}
            data={stageOptions}
            value={formData.schoolStageId}
            onChange={(val) => updateField('schoolStageId', val)}
            disabled={schoolStagesLoading}
            withAsterisk
          />
          <Select
            label="Classes Applied for"
            placeholder={
              classRangesLoading ? 'Loading...' : 'Select Class Range'
            }
            data={classRangeOptions}
            value={formData.classRangeId}
            onChange={(val) => updateField('classRangeId', val)}
            disabled={classRangesLoading}
            withAsterisk
          />
          <DatePickerInput
            label="Order Date"
            placeholder="Select Date"
            valueFormat="DD/MM/YYYY"
            rightSection={<IconCalendar size={16} />}
            value={formData.orderDate}
            onChange={(val) => updateField('orderDate', val)}
            withAsterisk
          />
        </SimpleGrid>

        <Radio.Group
          label="Senior Secondary stage: stream for which permission / upgradation is sought"
          withAsterisk
          value={formData.stream}
          onChange={(val) => updateField('stream', val)}
        >
          <Group gap="xs" mt={6}>
            {streamData.map((stream) => (
              <Radio.Card
                key={stream.id}
                value={String(stream.id)}
                className="form-step__choice"
              >
                <Group gap="xs" wrap="nowrap">
                  <Radio.Indicator iconColor="white" color="blue.9" />
                  <Text size="sm">{stream.name}</Text>
                </Group>
              </Radio.Card>
            ))}
          </Group>
        </Radio.Group>

        <Stack gap={4}>
          <Select
            label="For upgradation: permanent / provisional recognition granted by"
            placeholder={grantAuthoritiesLoading ? 'Loading...' : 'Select'}
            data={recognitionAuthorityOptions}
            value={formData.grantAuthorityId}
            onChange={(val) => updateField('grantAuthorityId', val)}
            disabled={grantAuthoritiesLoading}
            withAsterisk
          />
          <Text size="xs" c="dimmed">
            Schools running in the state before 31.03.2007 as temporarily
            recognised are deemed permitted under this rule for recognition or
            upgradation.
          </Text>
        </Stack>
      </Stack>

      {/* B. Location details */}
      <Stack gap="md">
        <FormSectionTitle letter="B" title="Location Details" />
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <Select
            label="Area Type"
            placeholder={areaTypesLoading ? 'Loading...' : 'Select'}
            data={areaTypeOptions}
            value={formData.areaTypeId}
            onChange={(val) => updateField('areaTypeId', val)}
            disabled={areaTypesLoading}
            withAsterisk
          />
          <TextInput
            label="Plot No."
            placeholder="Plot No."
            value={formData.plotNo}
            onChange={(e) => updateField('plotNo', e.currentTarget.value)}
            withAsterisk
          />
          <TextInput
            label="Address"
            placeholder="Address"
            value={formData.address}
            onChange={(e) => updateField('address', e.currentTarget.value)}
            withAsterisk
          />
          <TextInput
            label="Sector / Mohalla"
            placeholder="Sector / Mohalla"
            value={formData.sectorMohalla}
            onChange={(e) =>
              updateField('sectorMohalla', e.currentTarget.value)
            }
            withAsterisk
          />
          <TextInput
            label="Assembly Constituency"
            placeholder="Assembly Constituency"
            value={formData.assemblyConstituency}
            onChange={(e) =>
              updateField('assemblyConstituency', e.currentTarget.value)
            }
            withAsterisk
          />
          <TextInput
            label="Telephone no. with STD code"
            placeholder="Telephone No."
            value={formData.telephoneNo}
            onChange={(e) => updateField('telephoneNo', e.currentTarget.value)}
            withAsterisk
          />
          <TextInput
            label="Mobile No."
            placeholder="Mobile No."
            value={formData.mobileNo}
            onChange={(e) => updateField('mobileNo', e.currentTarget.value)}
            withAsterisk
          />
          <TextInput
            label="Email Address"
            placeholder="Email Address"
            value={formData.emailAddress}
            onChange={(e) => updateField('emailAddress', e.currentTarget.value)}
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
            placeholder={schoolTypesLoading ? 'Loading...' : 'Select'}
            data={schoolTypeOptions}
            value={formData.schoolTypeId}
            onChange={(val) => updateField('schoolTypeId', val)}
            disabled={schoolTypesLoading}
            withAsterisk
          />
          <NumberInput
            label="Approximate no. of students to be admitted"
            value={formData.approxStudents}
            onChange={(val) => updateField('approxStudents', val)}
            withAsterisk
          />
          <Select
            label="Affiliating board"
            placeholder={affiliatingBoardsLoading ? 'Loading...' : 'Select'}
            data={affiliatingBoardOptions}
            value={formData.affiliatingBoardId}
            onChange={(val) => updateField('affiliatingBoardId', val)}
            disabled={affiliatingBoardsLoading}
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
                label="For 1st – 8th class"
                placeholder="Select"
                data={affiliatingBoardOptions}
                value={formData.curriculum1To8}
                onChange={(val) => updateField('curriculum1To8', val)}
              />
              <Select
                label="For 9th – 10th class"
                placeholder="Select"
                data={affiliatingBoardOptions}
                value={formData.curriculum9To10}
                onChange={(val) => updateField('curriculum9To10', val)}
              />
              <Select
                label="For 11th – 12th class"
                placeholder="Select"
                data={affiliatingBoardOptions}
                value={formData.curriculum11To12}
                onChange={(val) => updateField('curriculum11To12', val)}
              />
              <Select
                label="For 1st – 12th class"
                placeholder="Select"
                data={affiliatingBoardOptions}
                value={formData.curriculum1To12}
                onChange={(val) => updateField('curriculum1To12', val)}
              />
              <Select
                label="For 1st – 10th class"
                placeholder="Select"
                data={affiliatingBoardOptions}
                value={formData.curriculum1To10}
                onChange={(val) => updateField('curriculum1To10', val)}
              />
            </SimpleGrid>
          </Stack>
        </Box>

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <Select
            label="Medium of instructions"
            placeholder={moiLoading ? 'Loading...' : 'Select'}
            data={mediumOptions}
            value={formData.moiId}
            onChange={(val) => updateField('moiId', val)}
            disabled={moiLoading}
            withAsterisk
          />
          <Select
            label="Residential / day scholar"
            placeholder={schoolResidentialDaysLoading ? 'Loading...' : 'Select'}
            data={residentialTypeOptions}
            value={formData.residentialDayId}
            onChange={(val) => updateField('residentialDayId', val)}
            disabled={schoolResidentialDaysLoading}
            withAsterisk
          />
          <Select
            label="Applying for a minority school"
            placeholder={extendedYesNoLoading ? 'Loading...' : 'Select'}
            data={yesNoOptions}
            value={formData.minoritySchoolId}
            onChange={(val) => updateField('minoritySchoolId', val)}
            disabled={extendedYesNoLoading}
            withAsterisk
          />
        </SimpleGrid>
      </Stack>
    </Stack>
  );
}

export default GeneralInformation;
