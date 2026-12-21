import {
  Checkbox,
  Divider,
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
import {
  laboratoryOptions,
  otherRooms,
  yesNoOptions,
} from '../../data/options';

/* Hint text goes below the input (default Mantine order puts it above) */
const hintBelow: ('label' | 'input' | 'description' | 'error')[] = [
  'label',
  'input',
  'description',
  'error',
];

/* Dimension columns of the "other rooms" table */
const dimensions = ['Length', 'Breadth', 'Height'];

/* Stairs and ramp rows: Yes/No question + "If no, size" */
const stairRows = [
  { id: 'stairs-new', label: "For new school: 6' width" },
  {
    id: 'stairs-existing',
    label: `For existing school: 4'-6" width. Additional stair after linear distance of 100'`,
  },
];
const rampRows = [
  { id: 'ramp-new', label: "For new school: 6' width" },
  {
    id: 'ramp-existing',
    label: `For existing school: 6' width. If the school doesn't provide a ramp, then it should arrange the classes for the handicapped students on the ground floor`,
  },
];

/* Red asterisk used in table headers */
function Star() {
  return (
    <Text component="span" c="red">
      *
    </Text>
  );
}

/* Yes/No question with "If no, size" next to it */
function ProvisionRows({ rows }: { rows: { id: string; label: string }[] }) {
  return (
    <Stack gap="md">
      {rows.map((row) => (
        <SimpleGrid
          key={row.id}
          cols={{ base: 1, sm: 2 }}
          spacing="sm"
          style={{ alignItems: 'end' }}
        >
          <Select
            label={row.label}
            placeholder="Select"
            data={yesNoOptions}
            defaultValue="No"
            withAsterisk
          />
          <TextInput label="If no, size" placeholder="Size" />
        </SimpleGrid>
      ))}
    </Stack>
  );
}

/* Step 5 of Form-I: Building Details */
export function BuildingDetails() {
  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
          Building Details
        </Title>
        <Text size="sm" c="dimmed">
          Proposed Building Details
        </Text>
      </Stack>

      <Divider />

      {/* A. Proposed Plan details */}
      <Stack gap="xs">
        <FormSectionTitle letter="A" title="Proposed Plan" />
        <Select
          label="Proposed plan whether attached or duly signed by registered architect and owner or lessee"
          placeholder="Select"
          data={yesNoOptions}
          defaultValue="No"
          withAsterisk
        />

        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
          <NumberInput
            label="Covered area"
            defaultValue={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Ground Coverage"
            description="For new school; it should be confirming to Urban Development Department, Town and Country Planning Department, Panchayat and Development Department whichever is applicable."
            inputWrapperOrder={hintBelow}
            defaultValue={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Total covered area (in Sq. Ft.)"
            description="If more than one floor"
            inputWrapperOrder={hintBelow}
            defaultValue={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Percentage of Ground Coverage (in Sq. Ft.)"
            defaultValue={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="FAR"
            description="Floor Area Ratio (for new school)"
            inputWrapperOrder={hintBelow}
            defaultValue={0}
            hideControls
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
            defaultValue={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="No. of class rooms"
            description="One classroom for each section"
            inputWrapperOrder={hintBelow}
            defaultValue={0}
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
              {otherRooms.map((room) => (
                <Table.Tr key={room}>
                  <Table.Td>
                    <Text size="sm">{room}</Text>
                  </Table.Td>
                  <Table.Td>
                    <SegmentedControl
                      size="xs"
                      data={['Yes', 'No']}
                      defaultValue="No"
                      aria-label={`${room} lentered`}
                    />
                  </Table.Td>
                  {dimensions.map((dim) => (
                    <Table.Td key={dim}>
                      <NumberInput
                        placeholder={dim}
                        aria-label={`${room} ${dim}`}
                        hideControls
                      />
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))}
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
          />
          <TextInput
            label="For existing school: 6' for single loaded and 8' for double loaded"
            placeholder="Size"
          />
        </SimpleGrid>
      </Stack>

      {/* D. Stairs */}
      <Stack gap="xs">
        <FormSectionTitle letter="D" title="Stairs" />
        <ProvisionRows rows={stairRows} />
      </Stack>

      {/* E. Ramp */}
      <Stack gap="xs">
        <FormSectionTitle letter="E" title="Ramp" />
        <ProvisionRows rows={rampRows} />
      </Stack>

      {/* F. Provision of laboratory */}
      <Stack gap="xs">
        <FormSectionTitle letter="F" title="Provision of Laboratory" />
        <Checkbox.Group>
          <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="sm">
            {laboratoryOptions.map((lab) => (
              <Checkbox key={lab} value={lab} label={lab} />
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
            defaultValue="No"
            withAsterisk
          />
          <TextInput label="Mode of supply" placeholder="Mode of supply" />
          <Select
            label="Toilets & urinals separated for boys and girls"
            placeholder="Select"
            data={yesNoOptions}
            defaultValue="No"
            withAsterisk
          />
          <NumberInput
            label="Number of toilets for the girls"
            defaultValue={0}
            hideControls
            withAsterisk
          />
          <NumberInput
            label="Number of toilets for the boys"
            defaultValue={0}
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
            defaultValue="No"
            withAsterisk
          />
          <NumberInput
            label="Number of books"
            defaultValue={0}
            hideControls
            withAsterisk
          />
        </SimpleGrid>
      </Stack>
    </Stack>
  );
}

export default BuildingDetails;
