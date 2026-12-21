export interface ThemeColors {
  primary: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  accent: string;
  background: string;
  backgroundSecondary: string;
  surface: string;
  surfaceElevated: string;
  inputBackground: string;
  border: string;
  text: string;
  textSecondary: string;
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
  primary: '#087F8C',
  primarySoft: '#E2F4F5',
  secondary: '#0C9F9A',
  secondarySoft: '#E4F7F6',
  accent: '#16B8AD',
  background: '#F4FAFA',
  backgroundSecondary: '#EAF3F3',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FCFC',
  inputBackground: '#F0F6F6',
  border: '#DCE9E9',
  text: '#17343B',
  textSecondary: '#587078',
  textMuted: '#84979D',
  textInverse: '#FFFFFF',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  error: '#DC2626',
  errorSoft: '#FEE2E2',
  tabBar: '#FFFFFF',
  tabBarBorder: '#DCE9E9',
  tabInactive: '#84979D',
};

export const darkTheme: ThemeColors = {
  primary: '#20C7B7',
  primarySoft: '#12363B',
  secondary: '#14A99E',
  secondarySoft: '#102F34',
  accent: '#75E5DC',
  background: '#0B1220',
  backgroundSecondary: '#101A28',
  surface: '#151F2E',
  surfaceElevated: '#1C2939',
  inputBackground: '#111D2B',
  border: '#263746',
  text: '#F0F7F8',
  textSecondary: '#9BAEB6',
  textMuted: '#70848D',
  textInverse: '#0B1220',
  success: '#22C55E',
  successSoft: '#14532D',
  warning: '#F59E0B',
  warningSoft: '#78350F',
  error: '#EF4444',
  errorSoft: '#7F1D1D',
  tabBar: '#151F2E',
  tabBarBorder: '#263746',
  tabInactive: '#70848D',
};
