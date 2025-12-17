import { style } from '@vanilla-extract/css';
import { colors, borderRadius, spacing } from '../styles/tokens.css';

export const textarea = style({
  display: 'flex',
  width: '100%',
  minHeight: '5rem',
  borderRadius: borderRadius.md,
  border: '1px solid',
  fontSize: '0.875rem',
  padding: spacing[3],
  transition: 'all 0.2s',
  resize: 'vertical',
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: 'transparent',
      borderColor: colors.light.input,
      color: colors.light.foreground,
    },
    '[data-theme="dark"] &': {
      backgroundColor: 'transparent',
      borderColor: colors.dark.input,
      color: colors.dark.foreground,
    },
    '&:focus': {
      outline: 'none',
      borderColor: colors.light.ring,
    },
    '[data-theme="dark"] &:focus': {
      borderColor: colors.dark.ring,
    },
    '[data-theme="light"] &::placeholder': {
      color: colors.light.mutedForeground,
    },
    '[data-theme="dark"] &::placeholder': {
      color: colors.dark.mutedForeground,
    },
    '&:disabled': {
      cursor: 'not-allowed',
      opacity: 0.5,
    },
  },
});
