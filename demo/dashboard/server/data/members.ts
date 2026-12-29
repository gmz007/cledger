import { restrictedScreens } from '../../screens';
import type { Member, Preferences, RoleScreens } from '../../users/members';

/** A member as it is stored. The screens come from the role. */
export type MemberRecord = Omit<Member, 'screens'>;

export const initialRoleScreens: RoleScreens = {
  Administrator: restrictedScreens,
  Finance: ['overview', 'accounts', 'billing', 'usage'],
  Support: ['overview', 'accounts', 'usage', 'support'],
  Engineering: ['overview', 'usage', 'support', 'audit'],
};

/** What everyone in the example has as a password. */
export const examplePassword = 'bridge-2016';

export const initialPreferences: Preferences = {
  startScreen: 'overview',
  emails: ['ticket-assigned', 'renewal-due'],
};

export const initialMembers: MemberRecord[] = [
  {
    name: 'Alice Whitfield',
    email: 'a.whitfield@meridian.example',
    job: 'Co-founder, operations',
    office: 'Dublin',
    role: 'Administrator',
    lastActive: '2 min ago',
    status: 'Active',
  },
  {
    name: 'Rasheed Adeyemi',
    email: 'r.adeyemi@meridian.example',
    job: 'Co-founder, engineering',
    office: 'Dublin',
    role: 'Administrator',
    lastActive: '18 min ago',
    status: 'Active',
  },
  {
    name: 'Maeve Coyle',
    email: 'm.coyle@meridian.example',
    job: 'Head of finance',
    office: 'Dublin',
    role: 'Finance',
    lastActive: '1 h ago',
    status: 'Active',
  },
  {
    name: 'Joy Okafor',
    email: 'j.okafor@meridian.example',
    job: 'Accountant',
    office: 'Dublin',
    role: 'Finance',
    lastActive: '34 min ago',
    status: 'Active',
  },
  {
    name: 'Lena Braithwaite',
    email: 'l.braithwaite@meridian.example',
    job: 'Account manager, UK',
    office: 'Dublin',
    role: 'Support',
    lastActive: '9 min ago',
    status: 'Active',
  },
  {
    name: 'Petra Lindqvist',
    email: 'p.lindqvist@meridian.example',
    job: 'Account manager, Europe',
    office: 'Dublin',
    role: 'Support',
    lastActive: '26 min ago',
    status: 'Active',
  },
  {
    name: 'Denis Fournier',
    email: 'd.fournier@meridian.example',
    job: 'Account manager, Americas',
    office: 'Boston',
    role: 'Support',
    lastActive: '5 min ago',
    status: 'Active',
  },
  {
    name: 'Sora Nakamura',
    email: 's.nakamura@meridian.example',
    job: 'Account manager, Asia-Pacific',
    office: 'Singapore',
    role: 'Support',
    lastActive: '3 h ago',
    status: 'Active',
  },
  {
    name: 'Priya Raman',
    email: 'p.raman@meridian.example',
    job: 'Sales',
    office: 'Boston',
    role: 'Support',
    lastActive: '41 min ago',
    status: 'Active',
  },
  {
    name: 'Mei Tan',
    email: 'm.tan@meridian.example',
    job: 'Support engineer',
    office: 'Singapore',
    role: 'Support',
    lastActive: '2 h ago',
    status: 'Active',
  },
  {
    name: 'Rafael Sandoval',
    email: 'r.sandoval@meridian.example',
    job: 'Support engineer',
    office: 'Boston',
    role: 'Support',
    lastActive: null,
    status: 'Invited',
  },
  {
    name: 'Kofi Mensah',
    email: 'k.mensah@meridian.example',
    job: 'Engineer, sensors',
    office: 'Dublin',
    role: 'Engineering',
    lastActive: '12 min ago',
    status: 'Active',
  },
  {
    name: 'Hana Dvorak',
    email: 'h.dvorak@meridian.example',
    job: 'Engineer, mobile app',
    office: 'Dublin',
    role: 'Engineering',
    lastActive: '1 h ago',
    status: 'Active',
  },
  {
    name: 'Nils Aaberg',
    email: 'n.aaberg@meridian.example',
    job: 'Engineer, platform',
    office: 'Dublin',
    role: 'Engineering',
    lastActive: '22 min ago',
    status: 'Active',
  },
  {
    name: 'Aoife Brennan',
    email: 'a.brennan@meridian.example',
    job: 'Designer',
    office: 'Dublin',
    role: 'Engineering',
    lastActive: '4 h ago',
    status: 'Active',
  },
  {
    name: 'Tomas Ruiz',
    email: 't.ruiz@meridian.example',
    job: 'Contractor, reports',
    office: 'Boston',
    role: 'Engineering',
    lastActive: '29 Jun 2026',
    status: 'Suspended',
  },
];
