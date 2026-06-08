import type { Href } from 'expo-router';

export const ROUTES = {
  LOGIN: '/(auth)/login',
  REGISTER: '/(auth)/register',
  FORGOT_PASSWORD: '/(auth)/forgot-password',
  RESET_PASSWORD: '/(auth)/reset-password',
  DASHBOARD: '/(app)/(tabs)/dashboard',
  UNITS: '/(app)/(tabs)/units',
  MY_LEARNING: '/(app)/(tabs)/my-learning',
  LIBRARY: '/(app)/(tabs)/library',
  NOTIFICATIONS: '/(app)/(tabs)/notifications',
  MY_EXAMS: '/(app)/(tabs)/my-exams',
  PROFILE: '/(app)/profile',
} as const satisfies Record<string, Href>;

export function unitQuestionsHref(unitId: string, unitName?: string, unitImage?: string): Href {
  return {
    pathname: '/(app)/units/[unitId]/questions',
    params: { unitId, unitName: unitName ?? '', unitImage: unitImage ?? '' },
  };
}

export function examHref(examId: string): Href {
  return { pathname: '/(app)/exam/[examId]', params: { examId } };
}

export function examResultHref(examId: string): Href {
  return { pathname: '/(app)/my-exams/[examId]/result', params: { examId } };
}

export function libraryUnitHref(unitId: string, unitName?: string): Href {
  return {
    pathname: '/(app)/library/[unitId]',
    params: { unitId, unitName: unitName ?? '' },
  };
}

export function notificationDetailHref(id: string): Href {
  return { pathname: '/(app)/notifications/[id]', params: { id } };
}

export const PUBLIC_ROUTE_PREFIXES = ['/(auth)'] as const;

export function isPublicPath(path: string): boolean {
  return PUBLIC_ROUTE_PREFIXES.some((p) => path.startsWith(p));
}
