import { style } from '@vanilla-extract/css';
import { colors, spacing, borderRadius, shadows } from '../styles/tokens.css';

export const overlay = style({
  position: 'fixed',
  inset: 0,
  zIndex: 50,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  animation: 'fadeIn 0.2s ease-out',
  '@keyframes': {
    fadeIn: {
      from: { opacity: 0 },
      to: { opacity: 1 },
    },
  },
});

export const modal = style({
  backgroundColor: 'white',
  borderRadius: borderRadius.lg,
  boxShadow: shadows.xl,
  maxWidth: '500px',
  width: '90%',
  maxHeight: '80vh',
  overflow: 'hidden',
  animation: 'slideUp 0.3s ease-out',
  selectors: {
    '[data-theme="dark"] &': {
      backgroundColor: colors.dark.card,
    },
  },
  '@keyframes': {
    slideUp: {
      from: {
        opacity: 0,
        transform: 'translateY(20px)',
      },
      to: {
        opacity: 1,
        transform: 'translateY(0)',
      },
    },
  },
});

export const header = style({
  padding: spacing[6],
  borderBottom: '1px solid',
  selectors: {
    '[data-theme="light"] &': {
      borderColor: colors.light.border,
    },
    '[data-theme="dark"] &': {
      borderColor: colors.dark.border,
    },
  },
});

export const title = style({
  fontSize: '1.25rem',
  fontWeight: 600,
  margin: 0,
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.foreground,
    },
  },
});

export const content = style({
  padding: spacing[6],
});

export const prompt = style({
  fontSize: '1rem',
  lineHeight: 1.6,
  margin: 0,
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.foreground,
    },
  },
});

export const footer = style({
  padding: spacing[6],
  display: 'flex',
  justifyContent: 'flex-end',
  borderTop: '1px solid',
  selectors: {
    '[data-theme="light"] &': {
      borderColor: colors.light.border,
    },
    '[data-theme="dark"] &': {
      borderColor: colors.dark.border,
    },
  },
});

export const acknowledgeButton = style({
  padding: `${spacing[3]} ${spacing[6]}`,
  borderRadius: borderRadius.md,
  border: 'none',
  fontSize: '0.875rem',
  fontWeight: 500,
  cursor: 'pointer',
  transition: 'all 0.2s',
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: colors.light.primary,
      color: colors.light.primaryForeground,
    },
    '[data-theme="dark"] &': {
      backgroundColor: colors.dark.primary,
      color: colors.dark.primaryForeground,
    },
    '[data-theme="light"] &:hover': {
      opacity: 0.9,
    },
    '[data-theme="dark"] &:hover': {
      opacity: 0.9,
    },
  },
});
