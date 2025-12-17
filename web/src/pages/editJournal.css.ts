import { style } from '@vanilla-extract/css';
import { spacing, colors } from '../styles/tokens.css';

export const editJournalContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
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

export const form = style({
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[6],
});

export const formField = style({
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[2],
});

export const characterCount = style({
  fontSize: '0.875rem',
  selectors: {
    '[data-theme="light"] &': {
      color: colors.light.mutedForeground,
    },
    '[data-theme="dark"] &': {
      color: colors.dark.mutedForeground,
    },
  },
});

export const buttonGroup = style({
  display: 'flex',
  gap: spacing[4],
  justifyContent: 'center',
});
