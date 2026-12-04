import {
  BookOpen,
  ClipboardCheck,
  Inbox,
  LayoutDashboard,
  Megaphone,
  User,
} from 'lucide-react';
import { AppSidebarShell, type NavItem } from './AppSidebarShell';

const STUDENT_NAV: NavItem[] = [
  { to: '/student', label: 'Dashboard', end: true, icon: LayoutDashboard },
  { to: '/student/enrollments', label: 'Enrollments', icon: Inbox },
  { to: '/student/learning', label: 'My learning', icon: BookOpen },
  { to: '/student/assessments', label: 'Assessments', icon: ClipboardCheck },
  { to: '/student/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/student/profile', label: 'Profile', icon: User },
];

/**
 * Shell for signed-in students. Route protection is enforced by RequireRole and
 * every student API resolves ownership from the server-side session.
 */
export function StudentLayout() {
  return <AppSidebarShell items={STUDENT_NAV} />;
}
