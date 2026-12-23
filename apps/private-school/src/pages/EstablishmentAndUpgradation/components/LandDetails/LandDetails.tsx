import {
  Box,
  Divider,
  Flex,
  Group,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import FormSectionTitle from '../../../../common/components/FormSectionTitle/FormSectionTitle';
import {
  ownershipTypes,
  toSelectOptions,
  yesNoOptions,
} from '../../data/options';
import './LandDetails.css';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import { useEffect, useMemo } from 'react';
import { fetchDistricts } from '../../../../redux/auth/authSlice';

/* Sub-heading with a letter badge, e.g. "a  Lessor Details" */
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

/* Long yes/no questions of section C (shown as full-width rows) */
const landQuestions = [
  {
    id: 'land-sizra-attached',
    label:
      'If more than one patch, sizra of land duly countersigned by the Tehsildar be attached?',
    asterisk: true,
  },
  {
    id: 'land-suitable',
    label:
      'Whether pieces of land adjacent & easily approachable and functionally suitable?',
    asterisk: true,
  },
];

/* Step 4 of Form-I: Land Details */
export function LandDetails() {
  const dispatch = useAppDispatch();
  const { districts } = useAppSelector((state) => state.auth);
  useEffect(() => {
    dispatch(fetchDistricts(Number(6)));
  }, [dispatch]);
  const districtOptions = useMemo(
    () => toSelectOptions(districts),
    [districts]
  );
  return (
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

      <Divider />

      {/* A. Area details */}
      <Stack gap="md">
        <FormSectionTitle letter="A" title="Area Details" />
        <NumberInput
          className="md:w-1/2"
          label="Total land area (in sq. ft.)"
          defaultValue={0}
          decimalScale={2}
          fixedDecimalScale
          hideControls
          withAsterisk
        />

        <Select
          label="In addition to above, these schools shall provide or make arrangement for adequate playground within a responsible distance according to the number of students"
          placeholder="Select"
          data={yesNoOptions}
          defaultValue="No"
          withAsterisk
        />
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <NumberInput
            label="If yes, then area"
            defaultValue={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Distance"
            defaultValue={0}
            hideControls
            withAsterisk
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
            data={ownershipTypes}
            withAsterisk
          />
        </SimpleGrid>

        {/* If 'Leased' selected from above dropdown, the below stack will show (APPLY CONDITION HERE) */}
        {/* Lessor | Lessee side by side in one panel */}
        <Flex
          className="form-step__panel"
          direction={{ base: 'column', sm: 'row' }}
          gap="lg"
        >
          {/* a. Lessor details */}
          <Stack gap="sm" style={{ flex: 1, minWidth: 0 }}>
            <SubTitle letter="a" title="Lessor Details" />
            <TextInput label="Name" placeholder="Name" withAsterisk />
            <TextInput
              label="Address Line 1"
              placeholder="Address Line 1"
              withAsterisk
            />
            <TextInput label="Address Line 2" placeholder="Address Line 2" />
            <TextInput label="Address Line 3" placeholder="Address Line 3" />
            <Select
              label="District"
              placeholder="Select"
              data={districtOptions}
              withAsterisk
            />
            <TextInput
              label="Postal/Zip Code"
              placeholder="Postal/Zip Code"
              withAsterisk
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
            />
            <Select
              label="Whether authorized by the authority running the school?"
              placeholder="Select"
              data={yesNoOptions}
              defaultValue="No"
              withAsterisk
            />
            <Select
              label="Whether copy of resolution attached?"
              placeholder="Select"
              data={yesNoOptions}
              defaultValue="No"
              withAsterisk
            />
          </Stack>
        </Flex>
      </Stack>

      {/* C. Location of land */}
      <Stack gap="md">
        <FormSectionTitle letter="C" title="Location of Land" />

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <TextInput label="Khewat" placeholder="Khewat" withAsterisk />
          <Select
            label="Whether land is in one patch?"
            placeholder="Select"
            data={yesNoOptions}
            defaultValue="No"
            withAsterisk
          />
          <TextInput label="Khasra no." placeholder="Khasra no." withAsterisk />
          <TextInput
            label="No. of patches"
            placeholder="No. of patches"
            withAsterisk
          />
          <TextInput label="Killa" placeholder="Killa" withAsterisk />
          <TextInput label="Plot no." placeholder="Plot no." />
        </SimpleGrid>

        {/* Long questions: question on the left, Yes/No on the right */}
        <Stack gap="sm" className="form-step__panel">
          {landQuestions.map((q, index) => (
            <Stack key={q.id} gap="sm">
              {index > 0 && <Divider />}
              <Flex
                direction={{ base: 'column', sm: 'row' }}
                justify="space-between"
                align={{ base: 'stretch', sm: 'center' }}
                gap="sm"
              >
                <Text component="label" htmlFor={q.id} size="sm" fw={600}>
                  {q.label}{' '}
                  {q.asterisk && (
                    <Text component="span" c="red">
                      *
                    </Text>
                  )}
                </Text>
                <Select
                  id={q.id}
                  w={{ base: '100%', sm: 140 }}
                  style={{ flexShrink: 0 }}
                  data={yesNoOptions}
                  defaultValue="No"
                  allowDeselect={false}
                />
              </Flex>
            </Stack>
          ))}
        </Stack>
      </Stack>
    </Stack>
  );
}

export default LandDetails;
