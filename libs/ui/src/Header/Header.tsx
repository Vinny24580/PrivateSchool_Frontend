import {
  Box,
  Container,
  Divider,
  Flex,
  Group,
  Image,
  Menu,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from '@mantine/core';
import {
  IconChevronDown,
  IconId,
  IconLock,
  IconLogout,
  IconUser,
} from '@tabler/icons-react';
import './Header.css';
import { useNavigate } from 'react-router-dom';
import {
  useAppDispatch,
  useAppSelector,
} from '../../../../apps/private-school/src/redux/hooks';
import {
  clearAuthMessages,
  logoutUser,
} from '../../../../apps/private-school/src/features/auth/authSlice';
import emblem from '../../../../apps/private-school/src/assets/images/haryana-logo.png';
import portalLogo from '../../../../apps/private-school/src/assets/images/site-logo.png';
import { useEffect } from 'react';

function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

/* Applicant profile menu (shown on the right when showProfile is true) */
function ProfileMenu() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/', { replace: true });
  };

  return (
    <Menu position="bottom-end" width={260} shadow="md" radius="md">
      <Menu.Target>
        <UnstyledButton
          ml="auto"
          aria-label="Applicant menu"
          className="site-header__profile"
        >
          <Flex gap={{ base: 4, sm: 'sm' }} align="center" wrap="nowrap">
            <ThemeIcon size={40} radius="md" className="site-header__avatar">
              <IconUser size={20} />
            </ThemeIcon>
            <Stack gap={0} visibleFrom="sm">
              <Text size="sm" fw={600} className="site-header__profile-name">
                Applicant Name
              </Text>
              <Text size="xs" c="dimmed">
                [Applicant ID]
              </Text>
            </Stack>
            <IconChevronDown size={16} />
          </Flex>
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
        {/* Phones only: name and ID are not shown on the button */}
        <Stack gap={0} px="sm" py="xs" hiddenFrom="sm">
          <Text size="sm" fw={600} className="site-header__profile-name">
            Applicant Name
          </Text>
          <Text size="xs" c="dimmed">
            [Applicant ID]
          </Text>
        </Stack>
        <Divider my={4} hiddenFrom="sm" />

        <Group gap="sm" wrap="nowrap" p="xs">
          <ThemeIcon size={40} radius="md" className="site-header__school-icon">
            <IconUser size={20} />
          </ThemeIcon>
          <Text size="sm" fw={500}>
            Sample Public School, [City] [0000]
          </Text>
        </Group>

        <Divider my={4} />

        <Menu.Item leftSection={<IconId size={16} />}>My Profile</Menu.Item>
        <Menu.Item leftSection={<IconLock size={16} />}>
          Change Password
        </Menu.Item>
        <Menu.Item
          color="red"
          leftSection={<IconLogout size={16} />}
          onClick={handleLogout}
        >
          Logout
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

/* ---------- Page ---------- */

export function Header({ showProfile = false }: { showProfile?: boolean }) {
  const { successMessage } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  // 3 seconds baad Redux ka successMessage clear ho jayega
  useEffect(() => {
    if (!successMessage) return;

    const timer = setTimeout(() => {
      dispatch(clearAuthMessages());
    }, 3000);

    return () => clearTimeout(timer);
  }, [successMessage, dispatch]);

  return (
    <>
      {/* Header */}
      <Box component="header" className="site-header">
        <SiteContainer>
          <Group
            justify="space-between"
            py="sm"
            wrap={showProfile ? 'nowrap' : 'wrap'}
          >
            <Group gap="md" wrap="nowrap" miw={0}>
              <Image
                src={emblem}
                alt="Haryana emblem"
                h={showProfile ? { base: 44, sm: 60 } : 60}
                w="auto"
                fit="contain"
              />
              <Stack gap={0} miw={0}>
                <Title
                  fz={{ base: showProfile ? 14 : 16, md: 18 }}
                  className="site-header__title"
                >
                  Department of School Education
                </Title>
                <Text fz={{ base: 12, md: 14 }} c="dimmed">
                  Government of Haryana
                </Text>
              </Stack>
            </Group>

            {showProfile ? (
              <ProfileMenu />
            ) : (
              <Group gap="sm" wrap="nowrap" ml={{ base: 0, md: 'auto' }}>
                <Image
                  src={portalLogo}
                  alt="Portal logo"
                  h={58}
                  w="auto"
                  fit="contain"
                />
                <Flex
                  direction="column"
                  gap={0}
                  align={{ base: 'flex-start', md: 'flex-end' }}
                >
                  <Text fw={700} className="site-header__portal">
                    Private Schools &amp; Hostel Portal
                  </Text>
                  <Text size="xs" c="dimmed">
                    Recognition · Establishment · NOC
                  </Text>
                </Flex>
              </Group>
            )}
          </Group>
        </SiteContainer>
      </Box>
    </>
  );
}

export default Header;
