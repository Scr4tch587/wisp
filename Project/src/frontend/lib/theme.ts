import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';
 
// Wisp Core Design System
// Primary: #5B5DF0 (Indigo) - Calm Intelligence
// Accent: #FFB86C (Peach) - Warm Confidence
// Background: #F8FAFC - Clean Canvas

export const THEME = {
  light: {
    background: 'hsl(210 40% 98%)', // #F8FAFC - soft off-white
    foreground: 'hsl(222 47% 11%)', // #1E293B - deep slate
    card: 'hsl(0 0% 100%)', // white cards
    cardForeground: 'hsl(222 47% 11%)',
    popover: 'hsl(0 0% 100%)',
    popoverForeground: 'hsl(222 47% 11%)',
    primary: 'hsl(239 84% 65%)', // #5B5DF0 - indigo primary
    primaryForeground: 'hsl(0 0% 100%)', // white text on primary
    secondary: 'hsl(210 40% 96%)', // subtle gray for secondary elements
    secondaryForeground: 'hsl(222 47% 11%)',
    muted: 'hsl(210 40% 96%)',
    mutedForeground: 'hsl(215 16% 47%)', // #64748B - muted slate
    accent: 'hsl(28 100% 71%)', // #FFB86C - peach accent
    accentForeground: 'hsl(222 47% 11%)',
    destructive: 'hsl(0 84% 60%)',
    border: 'hsl(214 32% 91%)', // #E2E8F0 - subtle borders
    input: 'hsl(214 32% 91%)',
    ring: 'hsl(239 84% 65%)', // primary color for focus rings
    radius: '1rem', // 16px - more generous rounded corners
    chart1: 'hsl(239 84% 65%)',
    chart2: 'hsl(28 100% 71%)',
    chart3: 'hsl(215 16% 47%)',
    chart4: 'hsl(210 40% 96%)',
    chart5: 'hsl(222 47% 11%)',
  },
  dark: {
    // Keep minimal dark theme for future use (not currently active)
    background: 'hsl(222 47% 11%)',
    foreground: 'hsl(210 40% 98%)',
    card: 'hsl(217 33% 17%)',
    cardForeground: 'hsl(210 40% 98%)',
    popover: 'hsl(217 33% 17%)',
    popoverForeground: 'hsl(210 40% 98%)',
    primary: 'hsl(239 84% 75%)',
    primaryForeground: 'hsl(222 47% 11%)',
    secondary: 'hsl(217 33% 17%)',
    secondaryForeground: 'hsl(210 40% 98%)',
    muted: 'hsl(217 33% 17%)',
    mutedForeground: 'hsl(215 20% 65%)',
    accent: 'hsl(28 100% 71%)',
    accentForeground: 'hsl(222 47% 11%)',
    destructive: 'hsl(0 84% 60%)',
    border: 'hsl(217 33% 17%)',
    input: 'hsl(217 33% 17%)',
    ring: 'hsl(239 84% 75%)',
    radius: '1rem',
    chart1: 'hsl(239 84% 75%)',
    chart2: 'hsl(28 100% 71%)',
    chart3: 'hsl(215 20% 65%)',
    chart4: 'hsl(217 33% 17%)',
    chart5: 'hsl(210 40% 98%)',
  },
};
 
export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};