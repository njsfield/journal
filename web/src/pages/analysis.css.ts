import { style } from '@vanilla-extract/css';
import { spacing, colors, borderRadius } from '../styles/tokens.css';

export const analysisContainer = style({
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  padding: spacing[8],
});

export const loadingContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing[4],
  flex: 1,
});

export const contentWrapper = style({
  maxWidth: '800px',
  width: '100%',
  margin: '0 auto',
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[8],
});

export const header = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: spacing[4],
  flexWrap: 'wrap',
});

export const errorAlert = style({
  padding: spacing[4],
  borderRadius: borderRadius.md,
  marginBottom: spacing[4],
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: '#fee',
      color: '#c00',
      border: `1px solid #fcc`,
    },
    '[data-theme="dark"] &': {
      backgroundColor: '#411',
      color: '#faa',
      border: `1px solid #822`,
    },
  },
});

export const emptyState = style({
  textAlign: 'center',
  padding: spacing[12],
  borderRadius: borderRadius.lg,
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: colors.light.accent,
    },
    '[data-theme="dark"] &': {
      backgroundColor: colors.dark.accent,
    },
  },
});

export const emptyStateTitle = style({
  marginBottom: spacing[4],
  fontSize: '1.1rem',
});

export const emptyStateDescription = style({
  marginBottom: spacing[6],
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.mutedForeground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.mutedForeground,
    },
  },
});

export const generatedDate = style({
  marginBottom: spacing[6],
  fontSize: '0.9rem',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.mutedForeground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.mutedForeground,
    },
  },
});

export const analysisSummary = style({
  lineHeight: '1.8',
  whiteSpace: 'pre-wrap',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.foreground,
    },
  },
});

export const buttonWithSpinner = style({
  display: 'flex',
  alignItems: 'center',
  gap: spacing[2],
});
