import { style } from '@vanilla-extract/css';
import { spacing, colors } from '../styles/tokens.css';

export const journalViewContainer = style({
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

export const actionBar = style({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: spacing[4],
});

export const metadata = style({
  display: 'flex',
  gap: spacing[6],
  fontSize: '0.875rem',
  flexWrap: 'wrap',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.mutedForeground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.mutedForeground,
    },
  },
});

export const journalBody = style({
  whiteSpace: 'pre-wrap',
  lineHeight: '1.6',
  marginTop: spacing[4],
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.foreground,
    },
  },
});
