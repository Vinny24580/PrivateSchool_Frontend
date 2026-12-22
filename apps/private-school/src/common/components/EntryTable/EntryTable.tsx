import { useState } from 'react';
import {
  Button,
  NumberInput,
  Select,
  Table,
  Text,
  TextInput,
} from '@mantine/core';

export interface EntryColumn {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'select';
  placeholder?: string;
  options?: string[];
}

interface EntryRow {
  id: number;
  values: Record<string, string>;
}

/* Table with an entry row: fill the fields and press Add; Remove deletes a row */
export function EntryTable({
  columns,
  minWidth = 1000,
}: {
  columns: EntryColumn[];
  minWidth?: number;
}) {
  const [rows, setRows] = useState<EntryRow[]>([]);
  const [draft, setDraft] = useState<Record<string, string>>({});

  const setField = (key: string, value: string) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const addRow = () => {
    setRows((prev) => [...prev, { id: Date.now(), values: draft }]);
    setDraft({});
  };

  const removeRow = (id: number) =>
    setRows((prev) => prev.filter((row) => row.id !== id));

  return (
    <Table.ScrollContainer minWidth={minWidth}>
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
          {rows.map((row) => (
            <Table.Tr key={row.id}>
              {columns.map((col) => (
                <Table.Td key={col.key}>{row.values[col.key]}</Table.Td>
              ))}
              <Table.Td>
                <Button
                  color="red"
                  variant="light"
                  size="xs"
                  onClick={() => removeRow(row.id)}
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
                {col.type === 'select' && (
                  <Select
                    placeholder={col.placeholder ?? 'Please select'}
                    aria-label={col.label}
                    data={col.options ?? []}
                    value={draft[col.key] || null}
                    onChange={(value) => setField(col.key, value ?? '')}
                  />
                )}
                {col.type === 'number' && (
                  <NumberInput
                    placeholder={col.placeholder ?? col.label}
                    aria-label={col.label}
                    hideControls
                    value={draft[col.key] ?? ''}
                    onChange={(value) => setField(col.key, String(value))}
                  />
                )}
                {(col.type === 'text' || !col.type) && (
                  <TextInput
                    placeholder={col.placeholder ?? col.label}
                    aria-label={col.label}
                    value={draft[col.key] ?? ''}
                    onChange={(event) =>
                      setField(col.key, event.currentTarget.value)
                    }
                  />
                )}
              </Table.Td>
            ))}
            <Table.Td>
              <Button color="green" variant="light" size="xs" onClick={addRow}>
                Add
              </Button>
            </Table.Td>
          </Table.Tr>
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

export default EntryTable;