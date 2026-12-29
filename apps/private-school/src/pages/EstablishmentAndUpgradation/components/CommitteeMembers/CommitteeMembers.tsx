import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import {
  Alert,
  Button,
  Loader,
  NumberInput,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { IconAlertCircle, IconCheck } from '@tabler/icons-react';
import { useAppDispatch, useAppSelector } from '../../../../redux/hooks';
import {
  DEFAULT_FALLBACK_APP_ID,
  fetchManagingCommitteeMembers,
  removeManagingCommitteeMember,
  resetCommitteeMemberStatus,
  saveManagingCommitteeMember,
} from '../../../../redux/form1/form1Slice';

export interface CommitteeMembersRef {
  submitForm: () => Promise<boolean>;
  resetForm: () => void;
}

interface CommitteeMembersProps {
  appId?: number;
}

interface MemberDraft {
  name: string;
  age: number | string;
  qualification: string;
  profession: string;
  designation: string;
}

const INITIAL_DRAFT: MemberDraft = {
  name: '',
  age: '',
  qualification: '',
  profession: '',
  designation: '',
};

/* Column headings of the members table (all fields are mandatory) */
const columns = ['Name', 'Age', 'Qualification', 'Profession', 'Designation'];

/* Step 3 of Form-I: Committee members */
export const CommitteeMembers = forwardRef<
  CommitteeMembersRef,
  CommitteeMembersProps
>(({ appId: propAppId }, ref) => {
  const dispatch = useAppDispatch();
  const {
    savedAppId,
    form1Heads,
    committeeMembers,
    loadingCommitteeMembers,
    committeeMembersError,
    savingCommitteeMember,
    removingCommitteeMemberId,
    committeeMemberActionError,
    committeeMemberActionSuccess,
  } = useAppSelector((state) => state.form1);

  const [draft, setDraft] = useState<MemberDraft>(INITIAL_DRAFT);
  const [draftErrors, setDraftErrors] = useState<
    Partial<Record<keyof MemberDraft, string>>
  >({});
  const [localError, setLocalError] = useState<string | null>(null);

  // Resolve AppId from form1Heads -> propAppId -> savedAppId -> fallback 26464
  const resolvedAppId = (() => {
    const headWithId = form1Heads?.sideBarHeads?.find(
      (h) => h.appId !== null && Number(h.appId) > 0
    );
    if (headWithId) return Number(headWithId.appId);
    if (propAppId && propAppId > 0) return propAppId;
    if (savedAppId && savedAppId > 0) return savedAppId;
    return DEFAULT_FALLBACK_APP_ID;
  })();

  // Fetch existing Managing Committee members on load
  useEffect(() => {
    if (resolvedAppId > 0) {
      dispatch(fetchManagingCommitteeMembers(resolvedAppId));
    }
  }, [dispatch, resolvedAppId]);

  useEffect(() => {
    return () => {
      dispatch(resetCommitteeMemberStatus());
    };
  }, [dispatch]);

  const setField = <K extends keyof MemberDraft>(
    field: K,
    value: MemberDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (localError) setLocalError(null);
    if (draftErrors[field]) {
      setDraftErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateDraft = (): boolean => {
    const nextErrors: Partial<Record<keyof MemberDraft, string>> = {};

    if (!draft.name.trim()) {
      nextErrors.name = 'Name is required';
    }

    const ageNum = Number(draft.age);
    if (
      draft.age === '' ||
      draft.age === null ||
      Number.isNaN(ageNum) ||
      ageNum < 18 ||
      ageNum > 120
    ) {
      nextErrors.age = 'Age must be between 18 and 120';
    }

    if (!draft.qualification.trim()) {
      nextErrors.qualification = 'Qualification is required';
    }

    if (!draft.profession.trim()) {
      nextErrors.profession = 'Profession is required';
    }

    if (!draft.designation.trim()) {
      nextErrors.designation = 'Designation is required';
    }

    setDraftErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAddMember = async () => {
    setLocalError(null);

    if (!validateDraft()) {
      setLocalError(
        'Please fill all mandatory member details correctly before clicking Add.'
      );
      return;
    }

    const result = await dispatch(
      saveManagingCommitteeMember({
        appId: resolvedAppId,
        name: draft.name.trim(),
        age: Number(draft.age),
        qualification: draft.qualification.trim(),
        profession: draft.profession.trim(),
        designation: draft.designation.trim(),
      })
    );

    if (saveManagingCommitteeMember.fulfilled.match(result)) {
      setDraft(INITIAL_DRAFT);
      setDraftErrors({});
      setLocalError(null);
    }
  };

  const handleRemoveMember = async (psMgmtCommListId: number) => {
    setLocalError(null);
    await dispatch(
      removeManagingCommitteeMember({
        appId: resolvedAppId,
        psMgmtCommListId,
      })
    );
  };

  // Validate on "Save and Next" before navigating to Land Details
  const submitForm = async (): Promise<boolean> => {
    setLocalError(null);

    if (committeeMembers.length === 0) {
      setLocalError(
        'Please add at least one Committee Member before proceeding to Land Details.'
      );
      return false;
    }

    return true;
  };

  const resetForm = () => {
    setDraft(INITIAL_DRAFT);
    setDraftErrors({});
    setLocalError(null);
    dispatch(resetCommitteeMemberStatus());
  };

  useImperativeHandle(ref, () => ({
    submitForm,
    resetForm,
  }));

  const activeError =
    localError || committeeMemberActionError || committeeMembersError;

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

      {loadingCommitteeMembers && (
        <Alert color="blue" icon={<Loader size={16} />}>
          Loading Committee Members...
        </Alert>
      )}

      {activeError && (
        <Alert
          icon={<IconAlertCircle size={16} />}
          color="red"
          title={activeError}
          withCloseButton
          onClose={() => {
            setLocalError(null);
            dispatch(resetCommitteeMemberStatus());
          }}
        />
      )}

      {committeeMemberActionSuccess && !activeError && (
        <Alert
          icon={<IconCheck size={16} />}
          color="green"
          title="Success"
          withCloseButton
          onClose={() => dispatch(resetCommitteeMemberStatus())}
        >
          {committeeMemberActionSuccess}
        </Alert>
      )}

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
            {/* Added members from API */}
            {committeeMembers.map((member, idx) => (
              <Table.Tr
                key={
                  member.psMgmtCommListId > 0
                    ? member.psMgmtCommListId
                    : `${member.name}-${idx}`
                }
              >
                <Table.Td>{member.name}</Table.Td>
                <Table.Td>{member.age}</Table.Td>
                <Table.Td>{member.qualification}</Table.Td>
                <Table.Td>{member.profession}</Table.Td>
                <Table.Td>{member.designation}</Table.Td>
                <Table.Td>
                  <Button
                    color="red"
                    variant="light"
                    size="xs"
                    loading={
                      removingCommitteeMemberId === member.psMgmtCommListId
                    }
                    disabled={
                      savingCommitteeMember ||
                      removingCommitteeMemberId !== null
                    }
                    onClick={() => handleRemoveMember(member.psMgmtCommListId)}
                  >
                    Remove
                  </Button>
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
                  error={draftErrors.name}
                  disabled={savingCommitteeMember}
                  onChange={(e) => setField('name', e.currentTarget.value)}
                />
              </Table.Td>
              <Table.Td>
                <NumberInput
                  aria-label="Age"
                  placeholder="Age"
                  hideControls
                  min={18}
                  max={120}
                  allowDecimal={false}
                  value={draft.age}
                  error={draftErrors.age}
                  disabled={savingCommitteeMember}
                  onChange={(value) => setField('age', value)}
                />
              </Table.Td>
              <Table.Td>
                <TextInput
                  aria-label="Qualification"
                  placeholder="Qualification"
                  value={draft.qualification}
                  error={draftErrors.qualification}
                  disabled={savingCommitteeMember}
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
                  error={draftErrors.profession}
                  disabled={savingCommitteeMember}
                  onChange={(e) =>
                    setField('profession', e.currentTarget.value)
                  }
                />
              </Table.Td>
              <Table.Td>
                <TextInput
                  aria-label="Designation"
                  placeholder="Designation"
                  value={draft.designation}
                  error={draftErrors.designation}
                  disabled={savingCommitteeMember}
                  onChange={(e) =>
                    setField('designation', e.currentTarget.value)
                  }
                />
              </Table.Td>
              <Table.Td>
                <Button
                  color="green"
                  variant="light"
                  size="xs"
                  loading={savingCommitteeMember}
                  disabled={removingCommitteeMemberId !== null}
                  onClick={handleAddMember}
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
});

CommitteeMembers.displayName = 'CommitteeMembers';

export default CommitteeMembers;
