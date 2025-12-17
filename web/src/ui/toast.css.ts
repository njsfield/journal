import { style, keyframes } from '@vanilla-extract/css';
import { colors, borderRadius, spacing, shadows } from '../styles/tokens.css';

const slideIn = keyframes({
  '0%': { transform: 'translate(-50%, -100%)' },
  '100%': { transform: 'translate(-50%, 0)' },
});

export const toast = style({
  position: 'fixed',
  left: '50%',
  top: spacing[5],
  transform: 'translate(-50%, 0)',
  padding: `${spacing[4]} ${spacing[6]}`,
  borderRadius: borderRadius.lg,
  boxShadow: shadows.lg,
  zIndex: 1000,
  animation: `${slideIn} 0.3s ease-out`,
  display: 'flex',
  alignItems: 'center',
  gap: spacing[3],
  minWidth: '300px',
  maxWidth: '500px',
});

export const toastSuccess = style({
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: '#10b981',
      color: '#ffffff',
    },
    '[data-theme="dark"] &': {
      backgroundColor: '#059669',
      color: '#ffffff',
    },
  },
});

export const toastError = style({
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: colors.light.destructive,
      color: colors.light.destructiveForeground,
    },
    '[data-theme="dark"] &': {
      backgroundColor: colors.dark.destructive,
      color: colors.dark.destructiveForeground,
    },
  },
});

export const toastClose = style({
  background: 'none',
  border: 'none',
  color: 'inherit',
  cursor: 'pointer',
  fontSize: '1.25rem',
  padding: 0,
  lineHeight: 1,
  marginLeft: 'auto',
});
