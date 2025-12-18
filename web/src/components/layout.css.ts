import { style } from '@vanilla-extract/css';
import { colors, spacing, borderRadius } from '../styles/tokens.css';

export const layout = style({
  display: 'flex',
  flexDirection: 'column',
  minHeight: '100vh',
});

export const header = style({
  position: 'sticky',
  top: 0,
  zIndex: 50,
  width: '100%',
  borderBottom: '1px solid',
  selectors: {
    '[data-theme="light"] &': {
      borderColor: colors.light.border,
      backgroundColor: colors.light.background,
    },
    '[data-theme="dark"] &': {
      borderColor: colors.dark.border,
      backgroundColor: colors.dark.background,
    },
  },
});

export const headerContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: '4rem',
  maxWidth: '1280px',
  margin: '0 auto',
  padding: `0 ${spacing[4]}`,
  width: '100%',
});

export const logo = style({
  fontSize: '1.25rem',
  fontWeight: 600,
  textDecoration: 'none',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.foreground,
    },
  },
});

export const nav = style({
  display: 'none',
  gap: spacing[1],
  '@media': {
    '(min-width: 768px)': {
      display: 'flex',
      alignItems: 'center',
    },
  },
});

export const mobileMenuButton = style({
  display: 'block',
  '@media': {
    '(min-width: 768px)': {
      display: 'none',
    },
  },
});

export const mobileMenu = style({
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[2],
  padding: spacing[4],
  borderTop: '1px solid',
  selectors: {
    '[data-theme="light"] &': {
      borderColor: colors.light.border,
      backgroundColor: colors.light.background,
    },
    '[data-theme="dark"] &': {
      borderColor: colors.dark.border,
      backgroundColor: colors.dark.background,
    },
  },
  '@media': {
    '(min-width: 768px)': {
      display: 'none',
    },
  },
});

export const navLink = style({
  fontSize: '0.875rem',
  fontWeight: 500,
  padding: `${spacing[2]} ${spacing[3]}`,
  borderRadius: borderRadius.md,
  textDecoration: 'none',
  transition: 'all 0.2s',
  position: 'relative',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.foreground,
    },
    '[data-theme="light"] &:hover': {
      backgroundColor: colors.light.accent,
    },
    '[data-theme="dark"] &:hover': {
      backgroundColor: colors.dark.accent,
    },
  },
});

export const themeToggle = style({
  marginLeft: spacing[2],
});

export const main = style({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
});
