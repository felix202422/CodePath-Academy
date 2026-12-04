import {
  BookOpen,
  FileText,
  History,
  Inbox,
  LayoutDashboard,
  Mail,
  Megaphone,
  Users,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { AppSidebarShell, type NavItem } from './AppSidebarShell';

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Dashboard', end: true, icon: LayoutDashboard },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/enrollments', label: 'Enrollments', icon: Inbox },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/content', label: 'Content', icon: FileText },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/audit', label: 'Audit log', icon: History },
];

/**
 * Shell for administrators. Server-side ADMIN checks guard every /api/v1/admin
 * endpoint; this navigation is usability only (see docs/ARCHITECTURE.md).
 * Admin authentication is wired in Phase 3.
 */
export function AdminLayout() {
  return (
    <AppSidebarShell
      items={ADMIN_NAV}
      badge={
        // Wrapper carries the visibility rule: the Badge's own inline-flex
        // utility would otherwise override a `hidden` class on the badge itself.
        <span className="hidden xl:block">
          <Badge tone="info">Administration</Badge>
        </span>
      }
    />
  );
}
