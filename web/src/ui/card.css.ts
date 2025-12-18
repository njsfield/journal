import { style } from '@vanilla-extract/css';
import { colors, borderRadius, spacing } from '../styles/tokens.css';

export const card = style({
  borderRadius: borderRadius.lg,
  border: 'none',
  padding: spacing[6],
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: colors.light.card,
      borderColor: colors.light.border,
      color: colors.light.cardForeground,
    },
    '[data-theme="dark"] &': {
      backgroundColor: colors.dark.card,
      borderColor: colors.dark.border,
      color: colors.dark.cardForeground,
    },
  },
});

export const cardHeader = style({
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[2],
  marginBottom: spacing[6],
});

export const cardTitle = style({
  fontSize: '1.25rem',
  fontWeight: 600,
  lineHeight: 1.2,
  margin: 0,
});

export const cardDescription = style({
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

export const cardContent = style({
  padding: 0,
});

export const cardFooter = style({
  display: 'flex',
  alignItems: 'center',
  marginTop: spacing[6],
});
