import { useState } from 'react';
import {
  Accordion,
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Group,
  Paper,
  Radio,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconArrowLeft,
  IconBuilding,
  IconCheck,
  IconMapPin,
  IconPhone,
  IconUser,
} from '@tabler/icons-react';
import './Signup.css';
import { Link } from 'react-router-dom';
import {
  checkUserDuplicate,
  clearAuthMessages,
  registerSchoolUser,
  resetDuplicateStatus,
} from '../../features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';

/* ---------- Static data ---------- */

const steps = [
  'Personal Details',
  'Contact Details',
  'Address',
  'School category',
];

/* Replace with the districts coming from your API */
const districts = [
  'Ambala',
  'Bhiwani',
  'Charkhi Dadri',
  'Faridabad',
  'Fatehabad',
  'Gurugram',
  'Hisar',
  'Jhajjar',
  'Jind',
  'Kaithal',
  'Karnal',
  'Kurukshetra',
  'Mahendragarh',
  'Nuh',
  'Palwal',
  'Panchkula',
  'Panipat',
  'Rewari',
  'Rohtak',
  'Sirsa',
  'Sonipat',
  'Yamunanagar',
];

/* ---------- Small shared pieces ---------- */

function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

function FormSection({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Stack gap="md" p={{ base: 'sm', md: 'lg' }}>
      <Group gap="sm" wrap="nowrap">
        <ThemeIcon size={36} radius="md" className="signup-section__icon">
          {icon}
        </ThemeIcon>
        <Title fz={{ base: 15, lg: 16 }} className="signup-section__title">
          {title}
        </Title>
      </Group>
      {children}
    </Stack>
  );
}

function MobileInput({
  label,
  placeholder,
  withAsterisk,
  value,
  onChange,
  onBlur,
}: {
  label: string;
  placeholder: string;
  withAsterisk?: boolean;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}) {
  return (
    <TextInput
      className="signup-form__pre"
      label={label}
      placeholder={placeholder}
      withAsterisk={withAsterisk}
      leftSectionWidth={50}
      leftSection={<span className="signup-form__prefix">+91</span>}
      maxLength={10}
      value={value}
      onChange={(e) => onChange(e.currentTarget.value.replace(/\D/g, ''))}
      onBlur={onBlur}
    />
  );
}

/* ---------- Page ---------- */

export function Signup() {
  const dispatch = useAppDispatch();
  const {
    loading,
    duplicateCheckLoading,
    isDuplicateUser,
    duplicateMessage,
    error,
    successMessage,
  } = useAppSelector((state) => state.auth);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [primaryMobile, setPrimaryMobile] = useState('');
  const [secondaryMobile, setSecondaryMobile] = useState('');
  const [emailId, setEmailId] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [addressLine3, setAddressLine3] = useState('');
  const [district, setDistrict] = useState<string | null>(null);
  const [existingCategory, setExistingCategory] = useState<string>('no');
  const [formError, setFormError] = useState<string | null>(null);

  // Check duplicate on Primary Mobile or Email blur
  const handleDuplicateCheck = () => {
    if (primaryMobile.length === 10 || emailId.trim()) {
      dispatch(resetDuplicateStatus());
      dispatch(
        checkUserDuplicate({
          primaryMobile:
            primaryMobile.length === 10 ? primaryMobile : undefined,
          emailId: emailId.trim() || undefined,
        })
      );
    }
  };

  // Register Submit Handler
  const handleRegister = async () => {
    setFormError(null);
    dispatch(clearAuthMessages());

    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Please enter First name and Last name.');
      return;
    }

    if (primaryMobile.length !== 10) {
      setFormError('Please enter a valid 10-digit Primary mobile number.');
      return;
    }

    if (!emailId.trim() || !emailId.includes('@')) {
      setFormError('Please enter a valid Email ID.');
      return;
    }

    if (!addressLine1.trim() || !district) {
      setFormError('Please enter Address line 1 and select a District.');
      return;
    }

    // Check duplicate before submitting
    const dupCheckResult = await dispatch(
      checkUserDuplicate({
        primaryMobile,
        emailId: emailId.trim(),
      })
    );

    if (checkUserDuplicate.fulfilled.match(dupCheckResult)) {
      const respData = dupCheckResult.payload?.responseData as
        | { isDuplicate?: boolean }
        | boolean
        | undefined;
      const isDup =
        typeof respData === 'boolean'
          ? respData
          : Boolean(
              respData && typeof respData === 'object' && respData.isDuplicate
            );

      if (isDup) {
        setFormError(
          dupCheckResult.payload?.message ||
            'User already registered with this mobile number or email ID.'
        );
        return;
      }
    }

    const result = await dispatch(
      registerSchoolUser({
        firstName: firstName.trim(),
        middleName: middleName.trim(),
        lastName: lastName.trim(),
        primaryMobile,
        secondaryMobile: secondaryMobile.trim(),
        emailId: emailId.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim(),
        addressLine3: addressLine3.trim(),
        country: 'India',
        state: 'Haryana',
        district,
        isExistingSchool: existingCategory === 'yes',
      })
    );

    if (registerSchoolUser.fulfilled.match(result)) {
      setFirstName('');
      setMiddleName('');
      setLastName('');
      setPrimaryMobile('');
      setSecondaryMobile('');
      setEmailId('');
      setAddressLine1('');
      setAddressLine2('');
      setAddressLine3('');
      setDistrict(null);
      setExistingCategory('no');
    }
  };

  const activeError = formError || duplicateMessage || error;

  return (
    <Box className="signup-page">
      {/* Hero */}
      <Box component="section" className="signup-hero">
        <SiteContainer>
          <Stack gap={4} pt={28} pb={64}>
            {/* <Breadcrumbs separator=">" className="signup-hero__crumbs">
              <Text size="xs">Signup</Text>
              <Text size="xs" className="signup-hero__current">
                New registration
              </Text>
            </Breadcrumbs> */}
            <Text size="xs" className="signup-hero__current">
              New registration
            </Text>
            <Title
              // order={2}
              fz={{ base: 20, lg: 24 }}
              className="signup-hero__heading"
            >
              Register your school
            </Title>
            <Text size="sm" className="signup-hero__lead">
              Create your account to apply for establishment, recognition, NOC
              and review of recognition.
            </Text>
          </Stack>
        </SiteContainer>
      </Box>

      {/* Body */}
      <Box
        component="section"
        className="signup-body"
        pb={{ base: 32, lg: 48 }}
      >
        <SiteContainer>
          <Grid align="flex-start">
            {/* Left: what we'll ask */}
            <Grid.Col span={{ base: 12, md: 3 }} visibleFrom="md">
              <Paper radius="md" shadow="md" p="lg" className="signup-card">
                <Stack gap="md">
                  <Title order={5} className="signup-card__title">
                    What we&apos;ll ask
                  </Title>
                  {steps.map((label, index) => (
                    <Group key={label} gap="sm" wrap="nowrap">
                      <ThemeIcon
                        size={30}
                        radius="xl"
                        className="signup-steps__num"
                      >
                        <Text size="xs" fw={600} inherit>
                          {index + 1}
                        </Text>
                      </ThemeIcon>
                      <Text size="sm" fw={700}>
                        {label}
                      </Text>
                    </Group>
                  ))}
                </Stack>
              </Paper>
            </Grid.Col>

            {/* Right: registration form */}
            <Grid.Col span={{ base: 12, md: 9 }}>
              <Paper radius="md" shadow="md" className="signup-card">
                <Group
                  justify="space-between"
                  px={{ base: 'md', md: 'lg' }}
                  // py="md"
                  py={{ base: 'sm', md: 'md' }}
                >
                  <Title
                    fz={{ base: 18, lg: 20 }}
                    className="signup-card__title"
                  >
                    New registration
                  </Title>
                  <Text size="xs" c="dimmed">
                    <Text span c="red" inherit>
                      *
                    </Text>{' '}
                    Mandatory fields
                  </Text>
                </Group>

                <Divider />

                {(activeError || successMessage) && (
                  <Box px={{ base: 'sm', md: 'lg' }} pt="md">
                    {activeError && (
                      <Alert
                        icon={<IconAlertCircle size={16} />}
                        color="red"
                        variant="light"
                      >
                        {activeError}
                      </Alert>
                    )}
                    {successMessage && (
                      <Alert
                        icon={<IconCheck size={16} />}
                        color="green"
                        variant="light"
                      >
                        {successMessage}
                      </Alert>
                    )}
                  </Box>
                )}

                <FormSection
                  icon={<IconUser size={18} />}
                  title="Personal Details"
                >
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                    <TextInput
                      label="First name"
                      placeholder="First name"
                      withAsterisk
                      // radius={'md'}
                      value={firstName}
                      onChange={(e) => setFirstName(e.currentTarget.value)}
                    />
                    <TextInput
                      label="Middle name"
                      placeholder="Middle name"
                      value={middleName}
                      onChange={(e) => setMiddleName(e.currentTarget.value)}
                    />
                    <TextInput
                      label="Last name"
                      placeholder="Last name"
                      withAsterisk
                      value={lastName}
                      onChange={(e) => setLastName(e.currentTarget.value)}
                    />
                  </SimpleGrid>
                </FormSection>

                <Divider />

                <FormSection
                  icon={<IconPhone size={18} />}
                  title="Contact Details"
                >
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                    <MobileInput
                      label="Primary mobile"
                      placeholder="10-digit number"
                      withAsterisk
                      value={primaryMobile}
                      onChange={setPrimaryMobile}
                      onBlur={handleDuplicateCheck}
                    />
                    <MobileInput
                      label="Secondary mobile"
                      placeholder="Optional"
                      value={secondaryMobile}
                      onChange={setSecondaryMobile}
                    />
                    <TextInput
                      label="Email ID"
                      placeholder="name@example.com"
                      withAsterisk
                      value={emailId}
                      onChange={(e) => setEmailId(e.currentTarget.value)}
                      onBlur={handleDuplicateCheck}
                    />
                  </SimpleGrid>
                </FormSection>

                <Divider />

                <FormSection icon={<IconMapPin size={18} />} title="Address">
                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                    <TextInput
                      label="Address line 1"
                      placeholder="House / building, street"
                      withAsterisk
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.currentTarget.value)}
                    />
                    <TextInput
                      label="Address line 2"
                      placeholder="Area / locality"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.currentTarget.value)}
                    />
                    <TextInput
                      label="Address line 3"
                      placeholder="Landmark"
                      value={addressLine3}
                      onChange={(e) => setAddressLine3(e.currentTarget.value)}
                    />
                    <TextInput label="Country" defaultValue="India" disabled />
                    <TextInput
                      label="State"
                      defaultValue="Haryana"
                      placeholder="Haryana"
                      disabled
                    />
                    <Select
                      label="District"
                      placeholder="Select district"
                      data={districts}
                      withAsterisk
                      value={district}
                      onChange={setDistrict}
                    />
                  </SimpleGrid>
                </FormSection>

                <Divider />

                <FormSection
                  icon={<IconBuilding size={18} />}
                  title="Does your school fall in the existing school category?"
                >
                  <Radio.Group
                    value={existingCategory}
                    onChange={setExistingCategory}
                  >
                    {/* <Group gap="sm">
                      <Radio.Card value="yes" className="signup-choice" >
                        <Group gap="xs" wrap="nowrap">
                          <Radio.Indicator />
                          <Text size="sm">Yes</Text>
                        </Group>
                      </Radio.Card>
                      <Radio.Card value="no" className="signup-choice">
                        <Group gap="xs" wrap="nowrap">
                          <Radio.Indicator />
                          <Text size="sm">No</Text>
                        </Group>
                      </Radio.Card>
                    </Group> */}
                    <Group>
                      <Radio variant="light" label="Yes" value="yes" />
                      <Radio variant="light" label="No" value="no" />
                    </Group>
                  </Radio.Group>

                  <Accordion
                    classNames={{
                      item: 'signup-definition__item',
                      control: 'signup-definition__control',
                    }}
                  >
                    <Accordion.Item value="definition">
                      <Accordion.Control>
                        Definition of existing schools — click to read
                      </Accordion.Control>
                      <Accordion.Panel>
                        {/* Replace with the official definition */}
                        <Text size="sm">
                          Schools running in the state before 31.03.2007 as
                          temporarily recognised are deemed permitted under this
                          rule for recognition or upgradation.
                        </Text>
                      </Accordion.Panel>
                    </Accordion.Item>
                  </Accordion>
                </FormSection>

                {/* Actions */}
                <Group
                  justify="space-between"
                  px={{ base: 'md', md: 'lg' }}
                  py="md"
                  className="signup-actions"
                >
                  <Anchor
                    component={Link}
                    to="/"
                    size="sm"
                    className="signup-actions__back"
                  >
                    <IconArrowLeft size={16} />
                    Already registered? Sign in
                  </Anchor>
                  <Button
                    size="md"
                    className="btn-primary"
                    loading={loading || duplicateCheckLoading}
                    disabled={Boolean(isDuplicateUser)}
                    onClick={handleRegister}
                  >
                    Register
                  </Button>
                </Group>
              </Paper>
            </Grid.Col>
          </Grid>
        </SiteContainer>
      </Box>
    </Box>
  );
}

export default Signup;
