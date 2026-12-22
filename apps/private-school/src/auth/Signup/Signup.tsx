import { useEffect, useMemo, useState } from 'react';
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
  Loader,
  Paper,
  Radio,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
  Image,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconArrowLeft,
  IconBuilding,
  IconCheck,
  IconMapPin,
  IconPhone,
  IconRefresh,
  IconUser,
} from '@tabler/icons-react';
import './Signup.css';
import { Link, useNavigate } from 'react-router-dom';
import {
  checkUserDuplicate,
  clearAuthMessages,
  clearDistricts,
  clearFieldDuplicateStatus,
  fetchCaptcha,
  fetchDistricts,
  fetchStates,
  registerSchoolUser,
  resetDuplicateStatus,
} from '../../features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { CaptchaResponse } from '../../features/auth/authTypes';

const steps = [
  'Personal Details',
  'Contact Details',
  'Address',
  'School category',
];

const DEFAULT_STATE_LGD_CODE = '6'; // Haryana

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  mobileNo1?: string;
  emailId?: string;
  addressLine1?: string;
  stateLGDCode?: string;
  districtLGDCode?: string;
  captchaInput?: string;
}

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
  error,
  onChange,
  onBlur,
}: {
  label: string;
  placeholder: string;
  withAsterisk?: boolean;
  value: string;
  error?: string | null;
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
      error={error || undefined}
      onChange={(e) => onChange(e.currentTarget.value.replace(/\D/g, ''))}
      onBlur={onBlur}
    />
  );
}

/* ---------- Page ---------- */

export function Signup() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    loading,
    duplicateCheckLoading,
    isDuplicateUser,
    duplicateMessage,
    isMobileDuplicate,
    isMailDuplicate,
    mobileDuplicateMessage,
    mailDuplicateMessage,
    error,
    successMessage,
    states,
    districts,
    statesLoading,
    districtsLoading,
    captchaData,
    captchaLoading,
  } = useAppSelector((state) => state.auth);

  // Form states
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [mobileNo1, setMobileNo1] = useState('');
  const [mobileNo2, setMobileNo2] = useState('');
  const [emailId, setEmailId] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [addressLine3, setAddressLine3] = useState('');
  const [stateLGDCode, setStateLGDCode] = useState<string | null>(
    DEFAULT_STATE_LGD_CODE
  );
  const [districtLGDCode, setDistrictLGDCode] = useState<string | null>(null);
  const [existingCategory, setExistingCategory] = useState<string>('no');
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [lastCheckedMobile, setLastCheckedMobile] = useState('');
  const [lastCheckedMail, setLastCheckedMail] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const clearFieldError = (field: keyof FieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const updated = { ...prev };
      delete updated[field];
      return updated;
    });
  };

  // 1. Fetch all states on mount: GET /Common/GetStates
  useEffect(() => {
    dispatch(fetchStates());
  }, [dispatch]);

  // 2. Fetch districts whenever state dropdown changes: GET /Common/GetDistrict?StateLGDCode=...
  useEffect(() => {
    if (stateLGDCode) {
      dispatch(fetchDistricts(Number(stateLGDCode)));
    } else {
      dispatch(clearDistricts());
    }
  }, [dispatch, stateLGDCode]);

  // Map API State objects { id, name } to Mantine Select options { value, label }
  const stateOptions = useMemo(() => {
    return (states || []).map((item) => ({
      value: String(item.id),
      label: item.name,
    }));
  }, [states]);

  // Map API District objects { id, name } to Mantine Select options { value, label }
  const districtOptions = useMemo(() => {
    return (districts || []).map((item) => ({
      value: String(item.id),
      label: item.name,
    }));
  }, [districts]);

  // State dropdown onChange handler: passes selected state ID to fetch districts
  const handleStateChange = (selectedStateId: string | null) => {
    setStateLGDCode(selectedStateId);
    setDistrictLGDCode(null);
    if (selectedStateId) {
      clearFieldError('stateLGDCode');
    }
    if (!selectedStateId) {
      dispatch(clearDistricts());
    }
  };

  // Handle Mobile input change
  const handleMobileNo1Change = (val: string) => {
    setMobileNo1(val);
    if (val.trim()) {
      clearFieldError('mobileNo1');
    }
    if (val !== lastCheckedMobile) {
      setLastCheckedMobile('');
      dispatch(clearFieldDuplicateStatus('Mobile'));
    }
  };

  // Trigger duplicate check on Primary Mobile blur (when moving to next input field)
  const handleMobileBlur = async () => {
    const trimmedMobile = mobileNo1.trim();
    if (trimmedMobile.length === 10 && trimmedMobile !== lastCheckedMobile) {
      setLastCheckedMobile(trimmedMobile);
      const resultAction = await dispatch(
        checkUserDuplicate({
          type: 'Mobile',
          value: trimmedMobile,
        })
      );

      if (
        (checkUserDuplicate.fulfilled.match(resultAction) &&
          resultAction.payload.isDuplicate) ||
        checkUserDuplicate.rejected.match(resultAction)
      ) {
        setMobileNo1('');
        setLastCheckedMobile('');
      }
    }
  };

  // Handle Email input change
  const handleEmailChange = (val: string) => {
    setEmailId(val);
    if (val.trim()) {
      clearFieldError('emailId');
    }
    if (val.trim() !== lastCheckedMail) {
      setLastCheckedMail('');
      dispatch(clearFieldDuplicateStatus('Mail'));
    }
  };

  // Trigger duplicate check on Email blur (when moving to next input field)
  const handleEmailBlur = async () => {
    const trimmedEmail = emailId.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (isValidEmail && trimmedEmail !== lastCheckedMail) {
      setLastCheckedMail(trimmedEmail);
      const resultAction = await dispatch(
        checkUserDuplicate({
          type: 'Mail',
          value: trimmedEmail,
        })
      );

      if (
        (checkUserDuplicate.fulfilled.match(resultAction) &&
          resultAction.payload.isDuplicate) ||
        checkUserDuplicate.rejected.match(resultAction)
      ) {
        setEmailId('');
        setLastCheckedMail('');
      }
    }
  };

  // Register Submit Handler
  const handleRegister = async () => {
    setFormError(null);
    dispatch(clearAuthMessages());

    const errors: FieldErrors = {};
    const missingList: string[] = [];

    if (!firstName.trim()) {
      errors.firstName = 'Please enter First name.';
      missingList.push('First name');
    }
    if (!lastName.trim()) {
      errors.lastName = 'Please enter Last name.';
      missingList.push('Last name');
    }
    if (!mobileNo1.trim()) {
      errors.mobileNo1 = 'Please enter Primary mobile number.';
      missingList.push('Primary mobile');
    } else if (mobileNo1.length !== 10) {
      errors.mobileNo1 = 'Please enter a valid 10-digit Primary mobile number.';
      missingList.push('valid Primary mobile');
    }

    const trimmedEmail = emailId.trim();
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!trimmedEmail) {
      errors.emailId = 'Please enter Email ID.';
      missingList.push('Email ID');
    } else if (!isValidEmail) {
      errors.emailId = 'Please enter a valid Email ID.';
      missingList.push('valid Email ID');
    }

    if (!addressLine1.trim()) {
      errors.addressLine1 = 'Please enter Address line 1.';
      missingList.push('Address line 1');
    }
    if (!stateLGDCode) {
      errors.stateLGDCode = 'Please select State.';
      missingList.push('State');
    }
    if (!districtLGDCode) {
      errors.districtLGDCode = 'Please select District.';
      missingList.push('District');
    }
    if (!captchaInput.trim()) {
      errors.captchaInput = 'Please enter Captcha.';
      missingList.push('Captcha');
    }

    setFieldErrors(errors);

    if (missingList.length > 0) {
      if (missingList.length === 1) {
        setFormError(`Please enter ${missingList[0]}.`);
      } else {
        const lastItem = missingList.pop();
        setFormError(`Please enter ${missingList.join(', ')} and ${lastItem}.`);
      }
      return;
    }

    if (isMobileDuplicate) {
      setFormError(
        mobileDuplicateMessage ||
          'User already registered with this mobile number.'
      );
      setMobileNo1('');
      setLastCheckedMobile('');
      return;
    }

    if (isMailDuplicate) {
      setFormError(
        mailDuplicateMessage || 'User already registered with this email ID.'
      );
      setEmailId('');
      setLastCheckedMail('');
      return;
    }

    const mobileDupCheck = await dispatch(
      checkUserDuplicate({
        type: 'Mobile',
        value: mobileNo1.trim(),
      })
    );
    if (
      (checkUserDuplicate.fulfilled.match(mobileDupCheck) &&
        mobileDupCheck.payload.isDuplicate) ||
      checkUserDuplicate.rejected.match(mobileDupCheck)
    ) {
      setFormError(
        (checkUserDuplicate.fulfilled.match(mobileDupCheck)
          ? mobileDupCheck.payload.message
          : mobileDupCheck.payload) ||
          'User already registered with this mobile number.'
      );
      setMobileNo1('');
      setLastCheckedMobile('');
      return;
    }

    const mailDupCheck = await dispatch(
      checkUserDuplicate({
        type: 'Mail',
        value: emailId.trim(),
      })
    );
    if (
      (checkUserDuplicate.fulfilled.match(mailDupCheck) &&
        mailDupCheck.payload.isDuplicate) ||
      checkUserDuplicate.rejected.match(mailDupCheck)
    ) {
      setFormError(
        (checkUserDuplicate.fulfilled.match(mailDupCheck)
          ? mailDupCheck.payload.message
          : mailDupCheck.payload) ||
          'User already registered with this email ID.'
      );
      setEmailId('');
      setLastCheckedMail('');
      return;
    }

    const result = await dispatch(
      registerSchoolUser({
        firstName: firstName.trim(),
        middleName: middleName.trim(),
        lastName: lastName.trim(),
        mobileNo1: mobileNo1.trim(),
        mobileNo2: mobileNo2 ? mobileNo2.trim() : null,
        emailId: emailId.trim(),
        addressLine1: addressLine1 ? addressLine1.trim() : null,
        addressLine2: addressLine2 ? addressLine2.trim() : null,
        addressLine3: addressLine3 ? addressLine3.trim() : null,
        stateLGDCode: Number(stateLGDCode),
        districtLGDCode: Number(districtLGDCode),
        captchaTxt: captchaInput.trim(),
        captchaId: captchaData?.captchaId || '',
        isExistSchoolCategory: existingCategory === 'yes',
      })
    );

    if (registerSchoolUser.fulfilled.match(result)) {
      setFirstName('');
      setMiddleName('');
      setLastName('');
      setMobileNo1('');
      setMobileNo2('');
      setEmailId('');
      setAddressLine1('');
      setAddressLine2('');
      setAddressLine3('');
      setStateLGDCode(DEFAULT_STATE_LGD_CODE);
      setDistrictLGDCode(null);
      setExistingCategory('no');
      setLastCheckedMobile('');
      setLastCheckedMail('');
      setFieldErrors({});
      dispatch(resetDuplicateStatus());
      setTimeout(() => {
        dispatch(clearAuthMessages());
        navigate('/');
      }, 1500);
    }
  };

  const activeError = formError || duplicateMessage || error;
  useEffect(() => {
    dispatch(fetchCaptcha());
  }, [dispatch]);

  const handleRefreshCaptcha = () => {
    setCaptchaInput('');
    dispatch(fetchCaptcha());
  };

  /* ---------- Security code props ---------- */
  interface SecurityCodeProps {
    value: string;
    onChange: (value: string) => void;
    captchaData: CaptchaResponse | null;
    loading: boolean;
    onRefresh: () => void;
    error?: string;
    withAsterisk?: boolean;
  }

  function SecurityCode({
    value,
    onChange,
    captchaData,
    loading,
    onRefresh,
    error,
    withAsterisk = true,
  }: SecurityCodeProps) {
    return (
      <Stack gap={2}>
        <Text component="label" size="sm" fw={500}>
          Security code{' '}
          {withAsterisk && (
            <Text span c="var(--mantine-color-error)" inherit>
              *
            </Text>
          )}
        </Text>
        <SimpleGrid cols={2} spacing="xs">
          <Group className="captcha" justify="center" gap="xs" wrap="nowrap">
            {loading ? (
              <Loader size="xs" />
            ) : captchaData?.image ? (
              <Image
                src={captchaData.image}
                alt="Captcha"
                h={32}
                w={'auto'}
                fit="contain"
              />
            ) : (
              <Text className="captcha__code" size="sm">
                {captchaData?.captchaCode || '-----'}
              </Text>
            )}
            <IconRefresh
              size={20}
              className="captcha__refresh"
              style={{ cursor: 'pointer' }}
              onClick={onRefresh}
            />
          </Group>
          <TextInput
            placeholder="Type code"
            value={value}
            error={error}
            onChange={(e) => onChange(e.currentTarget.value)}
          />
        </SimpleGrid>
      </Stack>
    );
  }
  return (
    <Box className="signup-page">
      {/* Hero */}
      <Box component="section" className="signup-hero">
        <SiteContainer>
          <Group
            justify="space-between"
            align="center"
            wrap="wrap"
            gap="md"
            pt={28}
            pb={64}
          >
            <Stack gap={4}>
              <Text size="xs" className="signup-hero__current">
                New registration
              </Text>
              <Title
                fz={{ base: 24, md: 28, lg: 32 }}
                fw={800}
                c="#ffffff"
                className="signup-hero__heading"
              >
                Register your school
              </Title>
              <Text
                size="sm"
                fw={500}
                c="rgba(255, 255, 255, 0.9)"
                className="signup-hero__lead"
              >
                Create your account to apply for establishment, recognition, NOC
                and review of recognition.
              </Text>
            </Stack>

            <Button
              component={Link}
              to="/"
              variant="white"
              color="dark"
              size="sm"
              fw={700}
              // leftSection={<IconArrowLeft size={16} />}
              className="signup-actions__back"
            >
              Back to Sign in
            </Button>
          </Group>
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
                        title={activeError}
                      />
                    )}
                    {successMessage && (
                      <Alert
                        icon={<IconCheck size={16} />}
                        color="green"
                        variant="light"
                        title={successMessage}
                      />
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
                      value={firstName}
                      error={fieldErrors.firstName}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setFirstName(val);
                        if (val.trim()) clearFieldError('firstName');
                      }}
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
                      error={fieldErrors.lastName}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setLastName(val);
                        if (val.trim()) clearFieldError('lastName');
                      }}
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
                      value={mobileNo1}
                      error={mobileDuplicateMessage || fieldErrors.mobileNo1}
                      onChange={handleMobileNo1Change}
                      onBlur={handleMobileBlur}
                    />
                    <MobileInput
                      label="Secondary mobile"
                      placeholder="Optional"
                      value={mobileNo2}
                      onChange={setMobileNo2}
                    />
                    <TextInput
                      label="Email ID"
                      placeholder="name@example.com"
                      withAsterisk
                      value={emailId}
                      error={mailDuplicateMessage || fieldErrors.emailId}
                      onChange={(e) => handleEmailChange(e.currentTarget.value)}
                      onBlur={handleEmailBlur}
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
                      error={fieldErrors.addressLine1}
                      onChange={(e) => {
                        const val = e.currentTarget.value;
                        setAddressLine1(val);
                        if (val.trim()) clearFieldError('addressLine1');
                      }}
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
                    <Select
                      label="State"
                      placeholder={
                        statesLoading ? 'Loading states...' : 'Select state'
                      }
                      data={stateOptions}
                      searchable
                      clearable
                      withAsterisk
                      disabled={statesLoading}
                      value={stateLGDCode}
                      error={fieldErrors.stateLGDCode}
                      onChange={handleStateChange}
                    />
                    <Select
                      label="District"
                      placeholder={
                        districtsLoading
                          ? 'Loading districts...'
                          : !stateLGDCode
                          ? 'Select state first'
                          : 'Select district'
                      }
                      data={districtOptions}
                      searchable
                      clearable
                      withAsterisk
                      disabled={!stateLGDCode || districtsLoading}
                      value={districtLGDCode}
                      error={fieldErrors.districtLGDCode}
                      onChange={(val) => {
                        setDistrictLGDCode(val);
                        if (val) clearFieldError('districtLGDCode');
                      }}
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
                        <Text size="sm">
                          Schools running in the state before 31.03.2007 as
                          temporarily recognised are deemed permitted under this
                          rule for recognition or upgradation.
                        </Text>
                      </Accordion.Panel>
                    </Accordion.Item>
                  </Accordion>
                  <SecurityCode
                    value={captchaInput}
                    onChange={(value) => {
                      setCaptchaInput(value);

                      if (value.trim()) {
                        clearFieldError('captchaInput');
                      }
                    }}
                    captchaData={captchaData}
                    loading={captchaLoading}
                    onRefresh={handleRefreshCaptcha}
                    error={fieldErrors.captchaInput}
                    withAsterisk
                  />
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
                    // className="btn-primary"
                    variant='primary'
                    loading={loading || duplicateCheckLoading}
                    disabled={Boolean(
                      isDuplicateUser || isMobileDuplicate || isMailDuplicate
                    )}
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
