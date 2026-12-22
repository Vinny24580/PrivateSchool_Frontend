import {
  ActionIcon,
  Alert,
  Button,
  Divider,
  NumberInput,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import {
  IconCircleMinus,
  IconCirclePlus,
  IconInfoCircle,
} from '@tabler/icons-react';
import { useClassRooms, type ClassRoomDraft } from '../../hooks/useClassRooms';
import { yesNoOptions } from '../../data/options';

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

/* Step 6 of Form-I: Classroom Details */
function ClassRoomDetails() {
  const { rooms, draft, setField, addRoom, removeRoom } = useClassRooms();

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
            {/* Added rows */}
            {rooms.map((room) => (
              <Table.Tr key={room.id}>
                {columns.map((col) => (
                  <Table.Td key={col.key}>{room[col.key]}</Table.Td>
                ))}
                <Table.Td>
                  {/* <ActionIcon
                    variant="subtle"
                    color="red"
                    aria-label="Remove classroom"
                    onClick={() => removeRoom(room.id)}
                  >
                    <IconCircleMinus size={20} />
                  </ActionIcon> */}
                  <Button
                    color="red"
                    variant="light"
                    onClick={() => removeRoom(room.id)}
                    size="xs"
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
                      onChange={(value) => setField('lentered', value ?? '')}
                    />
                  ) : (
                    <NumberInput
                      placeholder={col.placeholder}
                      aria-label={col.label}
                      hideControls
                      value={draft[col.key]}
                      onChange={(value) => setField(col.key, String(value))}
                    />
                  )}
                </Table.Td>
              ))}
              <Table.Td>
                {/* <ActionIcon
                  variant="subtle"
                  color="green"
                  aria-label="Add classroom"
                  onClick={addRoom}
                >
                  <IconCirclePlus size={22} />
                </ActionIcon> */}
                <Button
                  color="green"
                  variant="light"
                  onClick={addRoom}
                  size="xs"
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
}

export default ClassRoomDetails;
