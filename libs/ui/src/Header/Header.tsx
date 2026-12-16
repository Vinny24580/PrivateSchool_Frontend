import {
  Box,
  Container,
  Divider,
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
import { Link } from 'react-router-dom';
import './Header.css';

import emblem from '../../../../apps/private-school/src/assets/images/haryana-logo.png';
import portalLogo from '../../../../apps/private-school/src/assets/images/site-logo.png';

function SiteContainer({ children }: { children: React.ReactNode }) {
  return (
    <Container size={1280} px={{ base: 16, md: 44 }}>
      {children}
    </Container>
  );
}

/* Applicant profile menu (shown on the right when showProfile is true) */
function ProfileMenu() {
  return (
    <Menu position="bottom-end" width={260} shadow="md" radius="md">
      <Menu.Target>
        <UnstyledButton className="site-header__profile">
          <Group gap="sm" wrap="nowrap">
            <ThemeIcon size={40} radius="md" className="site-header__avatar">
              <IconUser size={20} />
            </ThemeIcon>
            <Stack gap={0}>
              <Text size="sm" fw={600} className="site-header__profile-name">
                Applicant Name
              </Text>
              <Text size="xs" c="dimmed">
                [Applicant ID]
              </Text>
            </Stack>
            <IconChevronDown size={16} />
          </Group>
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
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
          component={Link}
          to="/"
          leftSection={<IconLogout size={16} />}
        >
          Logout
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

/* ---------- Page ---------- */

export function Header({ showProfile = false }: { showProfile?: boolean }) {
  return (
    <>
      {/* Header */}
      <Box component="header" className="site-header">
        <SiteContainer>
          <Group justify="space-between" py="sm">
            <Group gap="md" wrap="nowrap" miw={0}>
              <Image
                src={emblem}
                alt="Haryana emblem"
                h={60}
                w="auto"
                fit="contain"
              />
              <Stack gap={0} miw={0}>
                <Title
                  // order={4}
                  fz={{ base: 16, md: 18 }}
                  className="site-header__title"
                >
                  Department of School Education
                </Title>
                <Text
                  fz={{ base: 12, md: 14 }}
                  // size="sm"
                  c="dimmed"
                >
                  Government of Haryana
                </Text>
              </Stack>
            </Group>

            {showProfile ? (
              <ProfileMenu />
            ) : (
              <Group gap="sm" wrap="nowrap">
                <Image
                  src={portalLogo}
                  alt="Portal logo"
                  h={58}
                  w="auto"
                  fit="contain"
                />
                <Stack gap={0} align="flex-end">
                  <Text fw={700} className="site-header__portal">
                    Private Schools &amp; Hostel Portal
                  </Text>
                  <Text size="xs" c="dimmed">
                    Recognition · Establishment · NOC
                  </Text>
                </Stack>
              </Group>
            )}
          </Group>
        </SiteContainer>
      </Box>
    </>
  );
}

export default Header;
