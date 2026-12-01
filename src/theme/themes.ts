export interface ThemeColors {
  primary: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  background: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textMuted: string;
  textInverse: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;
  tabBar: string;
  tabBarBorder: string;
  tabInactive: string;
}

export const lightTheme: ThemeColors = {
  primary: '#2563EB',
  primarySoft: '#EFF6FF',
  secondary: '#4F46E5',
  secondarySoft: '#EEF2FF',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  error: '#DC2626',
  errorSoft: '#FEE2E2',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  tabInactive: '#94A3B8',
};

export const darkTheme: ThemeColors = {
  primary: '#3B82F6',
  primarySoft: '#1E3A8A',
  secondary: '#6366F1',
  secondarySoft: '#312E81',
  background: '#0B1120',
  surface: '#111827',
  surfaceElevated: '#1E293B',
  border: '#1F2937',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textInverse: '#FFFFFF',
  success: '#22C55E',
  successSoft: '#14532D',
  warning: '#F59E0B',
  warningSoft: '#78350F',
  error: '#EF4444',
  errorSoft: '#7F1D1D',
  tabBar: '#111827',
  tabBarBorder: '#1F2937',
  tabInactive: '#64748B',
};
