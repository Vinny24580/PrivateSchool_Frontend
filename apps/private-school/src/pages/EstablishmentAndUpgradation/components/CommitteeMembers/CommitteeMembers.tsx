import {
  ActionIcon,
  Button,
  Divider,
  NumberInput,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconCircleMinus, IconPlus } from '@tabler/icons-react';
import { useCommitteeMembers } from '../../hooks/useCommitteeMembers';

/* Column headings of the members table (all fields are mandatory) */
const columns = ['Name', 'Age', 'Qualification', 'Profession', 'Designation'];

/* Step 3 of Form-I: Committee members */
export function CommitteeMembers() {
  const { members, draft, setField, addMember, removeMember } =
    useCommitteeMembers();

  return (
    <Stack gap="lg">
      {/* Heading */}
      <Stack gap={2}>
        <Title fz={{ base: 18, lg: 22 }} className="form-step__title">
          Committee Members
        </Title>
        <Text size="sm" c="dimmed">
          List of Members in Managing Committee
        </Text>
      </Stack>

      <Table.ScrollContainer minWidth={760}>
        <Table verticalSpacing="sm" withTableBorder>
          <Table.Thead>
            <Table.Tr>
              {columns.map((column) => (
                <Table.Th key={column}>
                  {column}{' '}
                  <Text span c="red" inherit>
                    *
                  </Text>
                </Table.Th>
              ))}
              <Table.Th w={120}>Action</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {/* Added members */}
            {members.map((member) => (
              <Table.Tr key={member.id}>
                <Table.Td>{member.name}</Table.Td>
                <Table.Td>{member.age}</Table.Td>
                <Table.Td>{member.qualification}</Table.Td>
                <Table.Td>{member.profession}</Table.Td>
                <Table.Td>{member.designation}</Table.Td>
                <Table.Td>
                  {/* <Button
                    variant="subtle"
                    color="red"
                    size="compact-sm"
                    leftSection={<IconCircleMinus size={16} />}
                    onClick={() => removeMember(member.id)}
                  >
                    Remove
                  </Button> */}
                  <Button color='red' variant='light' onClick={() => removeMember(member.id)} size="xs">Remove</Button>
                </Table.Td>
              </Table.Tr>
            ))}

            {/* Entry row */}
            <Table.Tr>
              <Table.Td>
                <TextInput
                  aria-label="Name"
                  placeholder="Name"
                  value={draft.name}
                  onChange={(e) => setField('name', e.currentTarget.value)}
                />
              </Table.Td>
              <Table.Td>
                <NumberInput
                  aria-label="Age"
                  placeholder="Age"
                  hideControls
                  value={draft.age}
                  onChange={(value) => setField('age', value)}
                />
              </Table.Td>
              <Table.Td>
                <TextInput
                  aria-label="Qualification"
                  placeholder="Qualification"
                  value={draft.qualification}
                  onChange={(e) =>
                    setField('qualification', e.currentTarget.value)
                  }
                />
              </Table.Td>
              <Table.Td>
                <TextInput
                  aria-label="Profession"
                  placeholder="Profession"
                  value={draft.profession}
                  onChange={(e) => setField('profession', e.currentTarget.value)}
                />
              </Table.Td>
              <Table.Td>
                <TextInput
                  aria-label="Designation"
                  placeholder="Designation"
                  value={draft.designation}
                  onChange={(e) =>
                    setField('designation', e.currentTarget.value)
                  }
                />
              </Table.Td>
              <Table.Td>
                {/* <ActionIcon
                  variant="subtle"
                  color="green"
                  size="lg"
                  aria-label="Add member"
                  onClick={addMember}
                >
                  <IconPlus size={20} />
                </ActionIcon> */}
                <Button color='green' variant='light' onClick={addMember} size="xs">Add</Button>
              </Table.Td>
            </Table.Tr>
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Stack>
  );
}

export default CommitteeMembers;