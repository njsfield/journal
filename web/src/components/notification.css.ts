import { style, keyframes } from '@vanilla-extract/css';
import { colors, borderRadius, spacing, shadows } from '../styles/tokens.css';

const slideInUp = keyframes({
  '0%': { transform: 'translateY(100%)', opacity: 0 },
  '100%': { transform: 'translateY(0)', opacity: 1 },
});

const slideOutDown = keyframes({
  '0%': { transform: 'translateY(0)', opacity: 1 },
  '100%': { transform: 'translateY(100%)', opacity: 0 },
});

export const notificationContainer = style({
  position: 'fixed',
  bottom: spacing[4],
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[3],
  alignItems: 'center',
  pointerEvents: 'none',
  width: 'auto',
  maxWidth: '90vw',
});

export const notification = style({
  padding: `${spacing[4]} ${spacing[5]}`,
  borderRadius: borderRadius.lg,
  boxShadow: shadows.lg,
  animation: `${slideInUp} 0.3s ease-out`,
  display: 'flex',
  alignItems: 'center',
  gap: spacing[3],
  minWidth: '300px',
  maxWidth: '500px',
  pointerEvents: 'auto',
  position: 'relative',
  '@media': {
    '(max-width: 768px)': {
      minWidth: '280px',
      maxWidth: '90vw',
    },
  },
});

export const notificationExiting = style({
  animation: `${slideOutDown} 0.2s ease-in forwards`,
});

export const notificationSuccess = style({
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

export const notificationError = style({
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

export const notificationInfo = style({
  selectors: {
    '[data-theme="light"] &': {
      backgroundColor: colors.light.muted,
      color: colors.light.foreground,
      border: `1px solid ${colors.light.border}`,
    },
    '[data-theme="dark"] &': {
      backgroundColor: colors.dark.muted,
      color: colors.dark.foreground,
      border: `1px solid ${colors.dark.border}`,
    },
  },
});

export const notificationMessage = style({
  flex: 1,
  fontSize: '0.875rem',
  lineHeight: 1.5,
});

export const notificationClickable = style({
  transition: 'transform 0.2s',
  ':hover': {
    transform: 'scale(1.02)',
  },
});

export const notificationClose = style({
  position: 'absolute',
  top: spacing[2],
  right: spacing[2],
  background: 'none',
  border: 'none',
  color: 'inherit',
  cursor: 'pointer',
  fontSize: '1.25rem',
  padding: 0,
  lineHeight: 1,
  opacity: 0.7,
  transition: 'opacity 0.2s',
  width: '20px',
  height: '20px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  ':hover': {
    opacity: 1,
  },
});
