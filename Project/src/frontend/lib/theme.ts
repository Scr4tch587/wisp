import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';
 
// Wisp Core Design System - Light Mode
// Primary: #5B5DF0 (Indigo) - Calm Intelligence
// Background: #FFFFFF - Pure White
// Text: #000000 - Pure Black

export const THEME = {
  light: {
    background: 'hsl(0 0% 100%)', // #FFFFFF - pure white
    foreground: 'hsl(0 0% 0%)', // #000000 - pure black
    card: 'hsl(0 0% 98%)', // #FAFAFA - very subtle gray for cards
    cardForeground: 'hsl(0 0% 0%)',
    popover: 'hsl(0 0% 100%)',
    popoverForeground: 'hsl(0 0% 0%)',
    primary: 'hsl(239 84% 60%)', // #4B4ACF - slightly darker indigo
    primaryForeground: 'hsl(0 0% 100%)', // white text on primary
    secondary: 'hsl(0 0% 96%)', // #F5F5F5 - light gray for hover
    secondaryForeground: 'hsl(0 0% 0%)',
    muted: 'hsl(0 0% 96%)',
    mutedForeground: 'hsl(0 0% 45%)', // #737373 - medium gray
    accent: 'hsl(0 0% 96%)', // subtle gray instead of orange
    accentForeground: 'hsl(0 0% 0%)',
    destructive: 'hsl(0 84% 60%)',
    border: 'hsl(0 0% 90%)', // #E5E5E5 - neutral gray borders
    input: 'hsl(0 0% 90%)',
    ring: 'hsl(239 84% 60%)', // primary color for focus rings
    radius: '1rem',
    chart1: 'hsl(239 84% 60%)',
    chart2: 'hsl(0 0% 45%)',
    chart3: 'hsl(0 0% 60%)',
    chart4: 'hsl(0 0% 96%)',
    chart5: 'hsl(0 0% 0%)',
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
      ...DefaultTheme.colors,
      background: '#FFFFFF',
      border: '#E5E5E5',
      card: '#FAFAFA',
      notification: 'hsl(0 84% 60%)',
      primary: '#4B4ACF',
      text: '#000000',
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