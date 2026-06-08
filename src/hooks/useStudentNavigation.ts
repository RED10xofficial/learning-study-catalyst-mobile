import type { Href } from 'expo-router';
import { usePathname } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import {
  Bell,
  BookHeart,
  BookOpen,
  Crown,
  GraduationCap,
  LayoutDashboard,
  Library,
} from 'lucide-react-native';
import { ROUTES } from '@/lib/routes';

export type NavItem = {
  key: string;
  label: string;
  href: Href;
  icon: LucideIcon;
  exact?: boolean;
  isPremium?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard, exact: true },
  { key: 'units', label: 'Units', href: ROUTES.UNITS, icon: BookOpen },
  { key: 'learning', label: 'Learning', href: ROUTES.MY_LEARNING, icon: BookHeart },
  { key: 'library', label: 'Library', href: ROUTES.LIBRARY, icon: Library },
  { key: 'alerts', label: 'Alerts', href: ROUTES.NOTIFICATIONS, icon: Bell },
  { key: 'exams', label: 'Exams', href: ROUTES.MY_EXAMS, icon: GraduationCap },
  { key: 'premium', label: 'Premium', href: ROUTES.UNITS, icon: Crown, isPremium: true },
];

export function useStudentNavigation() {
  const pathname = usePathname();

  function isActive(item: NavItem): boolean {
    if (item.isPremium) return false;
    const path = pathname ?? '';
    if (item.key === 'dashboard') {
      return path.includes('/dashboard');
    }
    if (item.key === 'units') {
      return path.includes('/units') && !path.includes('/questions');
    }
    if (item.key === 'learning') {
      return path.includes('/my-learning');
    }
    if (item.key === 'library') {
      return path.includes('/library');
    }
    if (item.key === 'alerts') {
      return path.includes('/notifications');
    }
    if (item.key === 'exams') {
      return path.includes('/my-exams') || path.includes('/exam/');
    }
    return false;
  }

  return { navItems: NAV_ITEMS, isActive, pathname };
}

