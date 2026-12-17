import {
  Divider,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { IconCalendar } from '@tabler/icons-react';
import { yesNoOptions, schemes } from '../../data/options';
import './ManagingCommittee.css';
import { DatePickerInput } from '@mantine/dates';

/* Step 1 of Form-I: General information */
export function ManagingCommittee() {
  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="general-info__title">
          Managing Committee
        </Title>
        <Text size="sm" c="dimmed">
          Details of Authority to run the school (Refer to Rule-29)
        </Text>
      </Stack>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <TextInput label="School Name" placeholder="School Name" withAsterisk />
      </SimpleGrid>

      <Stack gap={6}>
        <Title fz={{ base: 16, lg: 18 }} className="general-info__title">
          Registration Details
        </Title>
        <Divider />
      </Stack>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <Select
          label="Scheme of management (Under Rule-31)"
          placeholder="Select scheme"
          data={schemes}
          withAsterisk
        />
        <TextInput label="Registration No." placeholder="Registration No." />
        <DatePickerInput
          label="Registration Date"
          placeholder="Select Date"
          valueFormat="DD/MM/YYYY"
          rightSection={<IconCalendar size={16} />}
          withAsterisk
        />
        <TextInput
          label="Registration Authority"
          placeholder="Registration Authority"
        />
        <Select
          label="Composition of Managing Committee"
          placeholder="Select"
          data={yesNoOptions}
          withAsterisk
        />
        <NumberInput label="No. of members" defaultValue={0} withAsterisk />
        <Select
          label="Whether Individual/Society/Trust is running anywhere else?"
          placeholder="Select"
          data={yesNoOptions}
          withAsterisk
        />
      </SimpleGrid>
      <Textarea
        label="If yes, give details"
        //   description="Input description"
        placeholder="Type here"
        //   withAsterisk
      />
    </Stack>
  );
}

export default ManagingCommittee;
