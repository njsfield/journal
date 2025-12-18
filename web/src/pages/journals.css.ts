import { style } from '@vanilla-extract/css';
import { spacing, colors, borderRadius } from '../styles/tokens.css';

export const journalsContainer = style({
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

export const errorContainer = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing[4],
  flex: 1,
});

export const errorText = style({
  fontSize: '1rem',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.destructive,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.destructive,
    },
  },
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

export const journalsList = style({
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[4],
});

export const journalCard = style({
  cursor: 'pointer',
  transition: 'transform 0.2s, box-shadow 0.2s',
  selectors: {
    '&:hover': {
      transform: 'translateY(-2px)',
    },
    '[data-theme="light"] &:hover': {
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    },
    '[data-theme="dark"] &:hover': {
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
    },
  },
});

export const journalCardHeader = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: spacing[4],
  marginBottom: spacing[2],
});

export const journalDate = style({
  margin: 0,
  fontSize: '0.875rem',
  whiteSpace: 'nowrap',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.mutedForeground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.mutedForeground,
    },
  },
});

export const journalSummary = style({
  margin: 0,
  lineHeight: '1.6',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.mutedForeground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.mutedForeground,
    },
  },
});

export const pagination = style({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: spacing[4],
  marginTop: spacing[8],
});

export const pageInfo = style({
  fontSize: '0.875rem',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.foreground,
    },
  },
});
