import { useEffect, useState } from 'react';
import {
  Alert,
  Anchor,
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Group,
  Image,
  List,
  Loader,
  PasswordInput,
  Paper,
  PinInput,
  SegmentedControl,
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
  IconChevronRight,
  IconDownload,
  IconFileCheck,
  IconFileTypePdf,
  IconInfoCircle,
  IconListCheck,
  IconLock,
  IconPhone,
  IconRefresh,
  IconShieldCheck,
  IconUser,
  IconFileText,
} from '@tabler/icons-react';
import './Login.css';
import { Link, useNavigate } from 'react-router-dom';
import ApplicationDetailsDrawer from '../../pages/AvailableApplications/components/ApplicationDetailsDrawer/ApplicationDetailsDrawer';
import { applicationDetails } from '../../pages/AvailableApplications/useApplicationDetails';
import {
  clearAuthMessages,
  fetchCaptcha,
  forgetPassword,
  forgetUserName,
  loginWithPassword,
  LoginWithOtp,
  ResendLoginOtp,
} from '../../features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { CaptchaResponse } from '../../features/auth/authTypes';

/* ---------- Static data ---------- */
const heroTiles = [
  { tag: 'Form-I', title: 'Establishment / Upgradation' },
  { tag: 'Form-II', title: 'Recognition of School' },
  { tag: 'NOC', title: 'No Objection Certificate' },
  { tag: 'Review', title: 'Review of Recognition' },
];

const services = [
  {
    key: 'form-1',
    tag: 'FORM-I',
    drawerTag: 'Form-I',
    title: 'Establishment / Upgradation of Private School',
    description: 'Apply to set up a new school or upgrade an existing one.',
    icon: <IconBuilding size={20} />,
  },
  {
    key: 'form-2',
    tag: 'FORM-II',
    drawerTag: 'Form-II',
    title: 'Application for Recognition of Private School',
    description: 'Apply for recognition once establishment conditions are met.',
    icon: <IconShieldCheck size={20} />,
  },
  {
    key: 'noc',
    tag: 'NOC',
    drawerTag: 'NOC',
    title: 'Issuance of No Objection Certificate',
    description: 'Request an NOC for affiliation or other board requirements.',
    icon: <IconFileCheck size={20} />,
  },
  {
    key: 'review',
    tag: 'REVIEW',
    drawerTag: 'Review',
    title: 'Review of Recognition of Private School',
    description: 'Submit your school for periodic review of recognition.',
    icon: <IconListCheck size={20} />,
  },
];

const usefulLinks = [
  'Department of School Education',
  'Chhota Doctor',
  'E-Learning & Entertainment',
  'Shiksha Saarthi Magazine',
  'New Education Policy 2015',
];

const helpItems = [
  {
    icon: <IconPhone size={20} />,
    title: 'Technical queries',
    text: '+91-0172-504-9801',
  },
  {
    icon: <IconDownload size={20} />,
    title: 'User manual',
    link: 'Download PDF',
  },
  {
    icon: <IconFileTypePdf size={20} />,
    title: 'Generate PDF',
    link: 'Print an application',
  },
];

/* ---------- Small shared pieces ---------- */
interface SecurityCodeProps {
  value: string;
  onChange: (value: string) => void;
  captchaData: CaptchaResponse | null;
  loading: boolean;
  onRefresh: () => void;
  withAsterisk?: boolean;
}

function SecurityCode({
  value,
  onChange,
  captchaData,
  loading,
  onRefresh,
  withAsterisk = true,
}: SecurityCodeProps) {
  return (
    <Stack gap={4}>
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
          onChange={(e) => onChange(e.currentTarget.value)}
        />
      </SimpleGrid>
    </Stack>
  );
}

/* Shown after clicking "Send OTP to registered mobile" */
interface OtpVerifyProps {
  onChangeUsername: () => void;
  maskedMobile: string | null;
  otp: string;
  onOtpChange: (value: string) => void;
  onVerify: () => void;
  onResend: () => void;
  loading: boolean;
}

function OtpVerify({
  onChangeUsername,
  maskedMobile,
  otp,
  onOtpChange,
  onVerify,
  onResend,
  loading,
}: OtpVerifyProps) {
  const [secondsLeft, setSecondsLeft] = useState(17);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  return (
    <Stack gap="md">
      <Anchor size="sm" className="otp-verify__back" onClick={onChangeUsername}>
        <IconArrowLeft size={16} /> Change username
      </Anchor>
      <Stack gap={4}>
        <Title order={4} className="login-card__title">
          Verify your mobile number
        </Title>
        <Text size="xs" c="dimmed">
          We&apos;ve sent a 4-digit OTP to{' '}
          <Text span fw={700} inherit>
            {maskedMobile || '+91 98••••••21'}
          </Text>{' '}
          . It is valid for 5 minutes.
        </Text>
      </Stack>
      <PinInput
        length={4}
        type="number"
        size="md"
        oneTimeCode
        aria-label="One time password"
        className="otp-verify__pin"
        value={otp}
        onChange={onOtpChange}
      />
      <Button
        fullWidth
        className="btn-primary"
        loading={loading}
        disabled={otp.length !== 4}
        onClick={onVerify}
      >
        Verify &amp; sign in
      </Button>
      {secondsLeft > 0 ? (
        <Text size="sm" c="dimmed" ta="center">
          Resend OTP in 00:{secondsLeft < 10 ? `0${secondsLeft}` : secondsLeft}
        </Text>
      ) : (
        <Anchor
          size="sm"
          ta="center"
          onClick={() => {
            setSecondsLeft(17);
            onResend();
          }}
        >
          Resend OTP
        </Anchor>
      )}
      <Text size="xs" c="dimmed">
        Mobile number changed or not receiving OTP? Sign in with your password
        or contact technical support.
      </Text>
    </Stack>
  );
}

function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

/* ---------- Page ---------- */
export function Login() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const {
    user,
    loading,
    captchaLoading,
    captchaData,
    maskedMobile,
    error,
    successMessage,
  } = useAppSelector((state) => state.auth);

  const [mode, setMode] = useState('password');
  const [otpSent, setOtpSent] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState<
    'password' | 'username' | null
  >(null);
  const [detailsOpened, setDetailsOpened] = useState(false);
  const [detailsKey, setDetailsKey] = useState(services[0].key);

  // Form states for API calls
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Recovery form states
  const [recoveryUserName, setRecoveryUserName] = useState('');
  const [recoveryTokenNumber, setRecoveryTokenNumber] = useState('');

  const activeService =
    services.find((s) => s.key === detailsKey) ?? services[0];

  useEffect(() => {
    dispatch(fetchCaptcha());
  }, [dispatch]);

  const handleRefreshCaptcha = () => {
    setCaptchaInput('');
    dispatch(fetchCaptcha());
  };

  const openRecovery = (
    type: 'password' | 'username' | null,
    preserveMessages = false
  ) => {
    setRecoveryMode(type);
    setRecoveryUserName('');
    setRecoveryTokenNumber('');
    setFormError(null);
    if (!preserveMessages) {
      dispatch(clearAuthMessages());
    }
    handleRefreshCaptcha();
  };

  const handlePasswordSignIn = async () => {
    setFormError(null);
    dispatch(clearAuthMessages());

    const hasUser = Boolean(userName.trim());
    const hasPass = Boolean(password.trim());
    const hasCaptcha = Boolean(captchaInput.trim());

    const missingFields: string[] = [];
    if (!hasUser) missingFields.push('username');
    if (!hasPass) missingFields.push('password');
    if (!hasCaptcha) missingFields.push('security code');

    if (missingFields.length > 0) {
      if (missingFields.length === 1) {
        setFormError(`Please enter ${missingFields[0]}.`);
      } else if (missingFields.length === 2) {
        setFormError(
          `Please enter ${missingFields[0]} and ${missingFields[1]}.`
        );
      } else {
        setFormError('Please enter username, password, and security code.');
      }
      return;
    }

    const result = await dispatch(
      loginWithPassword({
        userName: userName.trim(),
        password,
        captchaTxt: captchaInput.trim(),
        captchaId: captchaData?.captchaId || '',
      })
    );

    if (loginWithPassword.fulfilled.match(result)) {
      setOtpSent(true);
    } else {
      handleRefreshCaptcha();
    }
  };

  const handleOtpLogin = async () => {
    setFormError(null);
    dispatch(clearAuthMessages());

    if (!otpInput.trim()) {
      setFormError('Please enter the 4-digit OTP.');
      return;
    }

    if (otpInput.length !== 4) {
      setFormError('Please enter a valid 4-digit OTP.');
      return;
    }

    if (!user) {
      setFormError('User details not found. Please login again.');
      return;
    }

    const result = await dispatch(
      LoginWithOtp({
        otpCode: otpInput,
        mobile: user.mobileNo1,
        email: user.emailId,
        sessionId: user.sessionId || '',
        userId: user.userId,
      })
    );

    if (LoginWithOtp.fulfilled.match(result)) {
      navigate('/applications');
    }
  };

  const handleResendOtp = async () => {
    setFormError(null);
    dispatch(clearAuthMessages());
    // const result = await dispatch(
    //   ResendLoginOtp({
    //     userName: userName.trim(),
    //     otp: otpInput,
    //   })
    // );

    // if (ResendLoginOtp.fulfilled.match(result)) {
    //   navigate('/applications');
    // }
  };

  const handleRecoverySubmit = async () => {
    setFormError(null);
    dispatch(clearAuthMessages());

    if (recoveryMode === 'password') {
      const hasUser = Boolean(recoveryUserName.trim());
      const hasCaptcha = Boolean(captchaInput.trim());

      if (!hasUser && !hasCaptcha) {
        setFormError('Please enter your username and security code.');
        return;
      }
      if (!hasUser) {
        setFormError('Please enter your username.');
        return;
      }
      if (!hasCaptcha) {
        setFormError('Please enter the security code.');
        return;
      }

      const result = await dispatch(
        forgetPassword({
          userName: recoveryUserName.trim(),
          captchaTxt: captchaInput.trim(),
          captchaId: captchaData?.captchaId || '',
        })
      );

      if (forgetPassword.fulfilled.match(result)) {
        openRecovery(null, true);
      } else {
        handleRefreshCaptcha();
      }
    } else if (recoveryMode === 'username') {
      const hasToken = Boolean(recoveryTokenNumber.trim());
      const hasCaptcha = Boolean(captchaInput.trim());

      if (!hasToken && !hasCaptcha) {
        setFormError('Please enter your application number and security code.');
        return;
      }
      if (!hasToken) {
        setFormError('Please enter your application number.');
        return;
      }
      if (!hasCaptcha) {
        setFormError('Please enter the security code.');
        return;
      }

      const result = await dispatch(
        forgetUserName({
          tokenNumber: recoveryTokenNumber.trim(),
          captchaTxt: captchaInput.trim(),
          captchaId: captchaData?.captchaId || '',
        })
      );

      if (forgetUserName.fulfilled.match(result)) {
        openRecovery(null, true);
      } else {
        handleRefreshCaptcha();
      }
    }
  };

  const activeError = formError || error;

  return (
    <Box className="login-page">
      {/* Hero + sign-in */}
      <Box component="section" className="login-hero">
        <SiteContainer>
          <Grid align="center" py={{ base: 48, lg: 64 }}>
            {/* Left */}
            <Grid.Col span={{ base: 12, md: 7 }}>
              <Stack gap="md" align="flex-start">
                <Stack gap="xs" align="flex-start">
                  <Text size="xs" className="login-hero__pill">
                    Private Schools / Hostel Portal
                  </Text>
                  <Title
                    fz={{ base: 22, md: 26, lg: 30 }}
                    lh={{ base: 1.2, lg: 1.3 }}
                    className="login-hero__heading"
                  >
                    From application to approval, online.
                  </Title>
                  <Text
                    className="login-hero__lead"
                    fz={{ base: 14, lg: 16 }}
                    lh={{ base: 1.2, lg: 1.4 }}
                  >
                    Apply, upload documents and follow your application status
                    from one place, without visiting the office.
                  </Text>
                </Stack>
                <SimpleGrid
                  cols={{ base: 1, sm: 2 }}
                  spacing="sm"
                  w="100%"
                  maw={560}
                >
                  {heroTiles.map((t) => (
                    <Stack key={t.tag} gap={2} className="hero-tile">
                      <Text className="hero-tile__tag" size="xs">
                        {t.tag}
                      </Text>
                      <Text className="hero-tile__title" size="sm">
                        {t.title}
                      </Text>
                    </Stack>
                  ))}
                </SimpleGrid>

                <Group
                  className="login-hero__notice"
                  wrap="nowrap"
                  align="flex-start"
                  gap="sm"
                  maw={560}
                >
                  <IconInfoCircle
                    size={18}
                    className="login-hero__notice-icon"
                  />
                  <Text size="sm" component="p" m={0}>
                    For non-receipt of MIS Username and Password after
                    Recognition, email at{' '}
                    <Anchor
                      href="mailto:psharyana.loginissues@gmail.com"
                      className="login-hero__notice-link"
                    >
                      psharyana.loginissues@gmail.com
                    </Anchor>
                  </Text>
                </Group>
              </Stack>
            </Grid.Col>

            {/* Right: sign-in card */}
            <Grid.Col span={{ base: 12, md: 5 }}>
              <Paper
                radius="lg"
                p={{ base: 'md', lg: 'lg' }}
                shadow="xl"
                className="login-card"
              >
                <Stack gap="md">
                  {activeError && (
                    <Alert
                      icon={<IconAlertCircle size={16} />}
                      color="red"
                      variant="light"
                      p="xs"
                      title={activeError}
                    />
                  )}

                  {successMessage && (
                    <Alert
                      icon={<IconCheck size={16} />}
                      color="green"
                      variant="light"
                      p="xs"
                      title={successMessage}
                    />
                  )}

                  {recoveryMode === null ? (
                    <>
                      <Stack gap={2}>
                        <Title order={4} className="login-card__title">
                          Sign in to your account
                        </Title>
                        <Text size="xs" c="dimmed">
                          Use your MIS username and password.
                        </Text>
                      </Stack>

                      {/* <SegmentedControl
                        fullWidth
                        transitionDuration={500}
                        transitionTimingFunction="linear"
                        value={mode}
                        onChange={(value) => {
                          setMode(value);
                          setOtpSent(false);
                          setFormError(null);
                          dispatch(clearAuthMessages());
                        }}
                        data={[
                          { label: 'Password', value: 'password' },
                          // { label: 'Mobile OTP', value: 'otp' },
                        ]}
                        className="login-card__tabs"
                      /> */}

                      {/* {mode === 'otp' && otpSent ? ( */}
                      {otpSent ? (
                        <OtpVerify
                          onChangeUsername={() => {
                            setOtpSent(false);
                            setOtpInput('');
                            dispatch(clearAuthMessages());
                          }}
                          maskedMobile={maskedMobile}
                          otp={otpInput}
                          onOtpChange={setOtpInput}
                          onVerify={handleOtpLogin}
                          onResend={handleResendOtp}
                          loading={loading}
                        />
                      ) : (
                        <>
                          <TextInput
                            label="Username"
                            placeholder="Enter username"
                            leftSection={<IconUser size={16} />}
                            value={userName}
                            withAsterisk
                            onChange={(e) => setUserName(e.currentTarget.value)}
                          />

                          {mode === 'password' && (
                            <PasswordInput
                              label="Password"
                              placeholder="Enter password"
                              leftSection={<IconLock size={16} />}
                              value={password}
                              withAsterisk
                              onChange={(e) =>
                                setPassword(e.currentTarget.value)
                              }
                            />
                          )}

                          <SecurityCode
                            value={captchaInput}
                            onChange={setCaptchaInput}
                            captchaData={captchaData}
                            loading={captchaLoading}
                            onRefresh={handleRefreshCaptcha}
                            withAsterisk
                          />

                          <Button
                            fullWidth
                            // size="md"
                            className="btn-primary"
                            loading={loading}
                            onClick={
                              mode === 'otp'
                                ? handleOtpLogin
                                : handlePasswordSignIn
                            }
                          >
                            {mode === 'password'
                              ? 'Sign in'
                              : 'Send OTP to registered mobile'}
                          </Button>

                          {mode === 'password' ? (
                            <Group justify="space-between">
                              <Anchor
                                fz={{ base: 'xs', md: 'sm' }}
                                onClick={() => openRecovery('password')}
                              >
                                Forgot password?
                              </Anchor>

                              <Anchor
                                fz={{ base: 'xs', md: 'sm' }}
                                onClick={() => openRecovery('username')}
                              >
                                Forgot username?
                              </Anchor>
                            </Group>
                          ) : (
                            <Text size="xs" c="dimmed">
                              An OTP will be sent to the mobile number
                              registered with your school account.
                            </Text>
                          )}
                        </>
                      )}

                      <Divider
                        label="New to the portal?"
                        labelPosition="center"
                      />

                      <Button
                        fullWidth
                        component={Link}
                        to="/signup"
                        variant="outline"
                        className="btn-outline"
                      >
                        Register your school
                      </Button>
                    </>
                  ) : (
                    <>
                      <Stack gap={4}>
                        <Title order={4} className="login-card__title">
                          {recoveryMode === 'password'
                            ? 'Forgot Password?'
                            : 'Forgot Username?'}
                        </Title>

                        <Text size="xs" c="dimmed">
                          {recoveryMode === 'password'
                            ? 'Enter your MIS username to recover your password.'
                            : 'Enter your Application Number to recover your username.'}
                        </Text>
                      </Stack>

                      {recoveryMode === 'password' ? (
                        <TextInput
                          label="Username"
                          placeholder="Enter your username"
                          leftSection={<IconUser size={16} />}
                          value={recoveryUserName}
                          withAsterisk
                          onChange={(e) =>
                            setRecoveryUserName(e.currentTarget.value)
                          }
                        />
                      ) : (
                        <TextInput
                          label="Application No."
                          placeholder="Enter application number"
                          leftSection={<IconFileText size={16} />}
                          value={recoveryTokenNumber}
                          withAsterisk
                          onChange={(e) =>
                            setRecoveryTokenNumber(e.currentTarget.value)
                          }
                        />
                      )}

                      <SecurityCode
                        value={captchaInput}
                        onChange={setCaptchaInput}
                        captchaData={captchaData}
                        loading={captchaLoading}
                        onRefresh={handleRefreshCaptcha}
                      />

                      <Button
                        fullWidth
                        className="btn-primary"
                        loading={loading}
                        onClick={handleRecoverySubmit}
                      >
                        Submit
                      </Button>

                      <div className="text-center">
                        <Anchor
                          size="sm"
                          ta="center"
                          onClick={() => openRecovery(null)}
                        >
                          Back to Sign in
                        </Anchor>
                      </div>
                    </>
                  )}
                </Stack>
              </Paper>
            </Grid.Col>
          </Grid>
        </SiteContainer>
      </Box>

      {/* Applications */}
      <Box component="section" py={{ base: 32, lg: 48 }}>
        <SiteContainer>
          <Stack gap="xs" align="center" ta="center">
            <Title fz={{ base: 20, lg: 24 }} className="section-title">
              Applications
            </Title>
            <Text c="dimmed" fz={{ base: 14, lg: 16 }} maw={640}>
              Check the required documents and fees listed for each application,
              and keep your documents ready as PDF files (up to 30 MB each).
              Sign-in is required.
            </Text>
          </Stack>

          <SimpleGrid
            cols={{ base: 1, sm: 2, lg: 4 }}
            spacing="md"
            mt={{ base: 18, lg: 24 }}
          >
            {services.map((s) => (
              <Paper
                key={s.key}
                radius="md"
                p={{ base: 'sm', lg: 'md' }}
                withBorder
                h="100%"
                className={`service-card service-card--${s.key}`}
              >
                <Stack gap="xs" align="flex-start" h="100%">
                  <ThemeIcon
                    size={36}
                    radius="md"
                    className={`service-card__icon service-card__icon--${s.key}`}
                  >
                    {s.icon}
                  </ThemeIcon>
                  <span className="service-card__tag">{s.tag}</span>
                  <Title
                    fz={{ base: 15, lg: 16 }}
                    lh={{ base: 1.3, lg: 1.4 }}
                    className="service-card__title"
                  >
                    {s.title}
                  </Title>
                  <Text fz={{ base: 14, lg: 15 }} c="dimmed">
                    {s.description}
                  </Text>

                  <Button
                    mt="auto"
                    size="xs"
                    variant="default"
                    rightSection={<IconChevronRight size={14} />}
                    onClick={() => {
                      setDetailsKey(s.key);
                      setDetailsOpened(true);
                    }}
                  >
                    View details
                  </Button>
                </Stack>
              </Paper>
            ))}
          </SimpleGrid>
        </SiteContainer>
      </Box>

      {/* Useful links + help */}
      <Box component="section" pb={{ base: 32, lg: 48 }}>
        <SiteContainer>
          <Grid>
            <Grid.Col span={{ base: 12, md: 7 }}>
              <Paper
                radius="md"
                withBorder
                // p="xl"
                p={{ base: 'md', md: 'lg' }}
                h="100%"
                className="info-card"
              >
                <Title fz={{ base: 16, lg: 18 }} className="info-card__title">
                  Useful links
                </Title>
                <List
                  listStyleType="none"
                  center
                  icon={
                    <IconChevronRight
                      size={12}
                      className="info-card__chevron"
                    />
                  }
                >
                  {usefulLinks.map((label) => (
                    <List.Item key={label} className="info-card__link-item">
                      <Anchor href="#" size="sm">
                        {label}
                      </Anchor>
                    </List.Item>
                  ))}
                </List>
              </Paper>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 5 }}>
              <Paper
                radius="md"
                withBorder
                p={{ base: 'md', md: 'lg' }}
                h="100%"
                className="info-card"
              >
                <Title fz={{ base: 16, lg: 18 }} className="info-card__title">
                  Need help?
                </Title>
                <Stack gap="lg">
                  {helpItems.map((item) => (
                    <Group key={item.title} gap="md" wrap="nowrap">
                      <ThemeIcon
                        size={42}
                        radius="md"
                        className="help-item__icon"
                      >
                        {item.icon}
                      </ThemeIcon>
                      <Stack gap={0}>
                        <Text fw={600} size="sm">
                          {item.title}
                        </Text>
                        {item.text && (
                          <Text size="sm" c="dimmed">
                            {item.text}
                          </Text>
                        )}
                        {item.link && (
                          <Anchor href="#" size="xs">
                            {item.link}
                          </Anchor>
                        )}
                      </Stack>
                    </Group>
                  ))}
                </Stack>
              </Paper>
            </Grid.Col>
          </Grid>
        </SiteContainer>
      </Box>

      <ApplicationDetailsDrawer
        opened={detailsOpened}
        onClose={() => setDetailsOpened(false)}
        tag={activeService.drawerTag}
        details={applicationDetails[activeService.key]}
        startTo="/"
        startLabel="Sign in to apply"
        onStart={() => {
          setDetailsOpened(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </Box>
  );
}

export default Login;
