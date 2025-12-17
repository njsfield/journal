import { style } from '@vanilla-extract/css';
import { spacing, colors } from '../styles/tokens.css';

export const createJournalContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
  padding: spacing[8],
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
