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
import {
  affiliatingBoards,
  applicationTypes,
  areaTypes,
  curriculumOptions,
  districts,
  mediums,
  recognitionAuthorities,
  residentialTypes,
  schoolTypes,
  stages,
  yesNoOptions,
} from '../../data/options';
import './GeneralInformation.css';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import { DatePickerInput } from '@mantine/dates';

/* Step 1 of Form-I: General information */
export function GeneralInformation() {
  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="general-info__title">
          General Information
        </Title>
        <Text size="sm" c="dimmed">
          Basic details of the proposed school.
        </Text>
      </Stack>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <Select
          label="Application Type"
          placeholder="Select Application Type"
          data={applicationTypes}
          withAsterisk
        />
        <Select
          label="District"
          placeholder="Select district"
          data={districts}
          withAsterisk
        />
      </SimpleGrid>

      <Stack gap={6}>
        <Title fz={{ base: 16, lg: 18 }} className="general-info__title">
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
            withAsterisk
          />
          <Select
            label="Stage for which permission / upgradation is applied"
            placeholder="Select Stage"
            data={stages}
            withAsterisk
          />
          <Select
            label="Classes Applied for"
            placeholder="Select Stage"
            data={stages}
            withAsterisk
          />
          <DatePickerInput
            label="Order Date"
            placeholder="Select Date"
            valueFormat="DD/MM/YYYY"
            rightSection={<IconCalendar size={16} />}
            withAsterisk
          />
        </SimpleGrid>

        <Radio.Group
          label="Senior Secondary stage: stream for which permission / upgradation is sought"
          withAsterisk
          defaultValue="commerce"
        >
          <Group gap="xs" mt={6}>
            {['Arts', 'Commerce', 'Science'].map((stream) => (
              <Radio.Card
                key={stream}
                value={stream.toLowerCase()}
                className="general-info__choice"
              >
                <Group gap="xs" wrap="nowrap">
                  <Radio.Indicator iconColor="white" color="blue.9" />
                  <Text size="sm">{stream}</Text>
                </Group>
              </Radio.Card>
            ))}
          </Group>
        </Radio.Group>

        <Stack gap={4}>
          <Select
            label="For upgradation: permanent / provisional recognition granted by"
            placeholder="Select"
            data={recognitionAuthorities}
            withAsterisk
          />
          <Text size="xs" c="dimmed">
            Schools running in the state before 31.03.2007 as temporarily
            recognised are deemed permitted under this rule for recognition or
            upgradation.
          </Text>
        </Stack>

        {/* <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <DatePickerInput
            label="Order Date"
            placeholder="Select Date"
            valueFormat="DD/MM/YYYY"
            rightSection={<IconCalendar size={16} />}
            withAsterisk
          />
        </SimpleGrid> */}
      </Stack>

      {/* B. Location details */}
      <Stack gap="md">
        <FormSectionTitle letter="B" title="Location Details" />
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <Select
            label="Area Type"
            placeholder="Select"
            data={areaTypes}
            withAsterisk
          />
          <TextInput label="Plot No." placeholder="Plot No." withAsterisk />
          <TextInput label="Address" placeholder="Address" withAsterisk />
          <TextInput
            label="Sector / Mohalla"
            placeholder="Sector / Mohalla"
            withAsterisk
          />
          <TextInput
            label="Assembly Constituency"
            placeholder="Assembly Constituency"
            withAsterisk
          />
          <TextInput
            label="Telephone no. with STD code"
            placeholder="Telephone No."
            withAsterisk
          />
          <TextInput label="Mobile No." placeholder="Mobile No." withAsterisk />
          <TextInput
            label="Email Address"
            placeholder="Email Address"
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
            placeholder="Select"
            data={schoolTypes}
            withAsterisk
          />
          <NumberInput
            label="Approximate no. of students to be admitted"
            defaultValue={0}
            withAsterisk
          />
          <Select
            label="Affiliating board"
            placeholder="Select"
            data={affiliatingBoards}
            withAsterisk
          />
        </SimpleGrid>

        <Box className="general-info__curriculum">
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
                data={curriculumOptions}
              />
              <Select
                label="For 9th – 10th class"
                placeholder="Select"
                data={curriculumOptions}
              />
              <Select
                label="For 11th – 12th class"
                placeholder="Select"
                data={curriculumOptions}
              />
              <Select
                label="For 1st – 12th class"
                placeholder="Select"
                data={curriculumOptions}
              />
              <Select
                label="For 1st – 10th class"
                placeholder="Select"
                data={curriculumOptions}
              />
            </SimpleGrid>
          </Stack>
        </Box>

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <Select
            label="Medium of instructions"
            placeholder="Select"
            data={mediums}
            withAsterisk
          />
          <Select
            label="Residential / day scholar"
            placeholder="Select"
            data={residentialTypes}
            withAsterisk
          />
          <Select
            label="Applying for a minority school"
            placeholder="Select"
            data={yesNoOptions}
            withAsterisk
          />
        </SimpleGrid>
      </Stack>
    </Stack>
  );
}

export default GeneralInformation;
