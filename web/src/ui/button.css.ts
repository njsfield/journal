import { recipe } from '@vanilla-extract/recipes';
import { colors, spacing, borderRadius } from '../styles/tokens.css';

export const button = recipe({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    fontSize: '0.875rem',
    fontWeight: 500,
    transition: 'all 0.2s',
    cursor: 'pointer',
    border: 'none',
    outline: 'none',
    textDecoration: 'none',
    ':disabled': {
      cursor: 'not-allowed',
      opacity: 0.5,
    },
    ':focus-visible': {
      outline: '2px solid',
      outlineOffset: '2px',
    },
  },
  variants: {
    variant: {
      default: {
        selectors: {
          '[data-theme="light"] &': {
            backgroundColor: colors.light.primary,
            color: colors.light.primaryForeground,
          },
          '[data-theme="dark"] &': {
            backgroundColor: colors.dark.primary,
            color: colors.dark.primaryForeground,
          },
        },
        ':hover:not(:disabled)': {
          opacity: 0.9,
        },
      },
      destructive: {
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
        ':hover:not(:disabled)': {
          opacity: 0.9,
        },
      },
      outline: {
        border: '1px solid',
        selectors: {
          '[data-theme="light"] &': {
            borderColor: colors.light.border,
            backgroundColor: 'transparent',
            color: colors.light.foreground,
          },
          '[data-theme="dark"] &': {
            borderColor: colors.dark.border,
            backgroundColor: 'transparent',
            color: colors.dark.foreground,
          },
        },
        ':hover:not(:disabled)': {
          selectors: {
            '[data-theme="light"] &': {
              backgroundColor: colors.light.accent,
            },
            '[data-theme="dark"] &': {
              backgroundColor: colors.dark.accent,
            },
          },
        },
      },
      secondary: {
        selectors: {
          '[data-theme="light"] &': {
            backgroundColor: colors.light.secondary,
            color: colors.light.secondaryForeground,
          },
          '[data-theme="dark"] &': {
            backgroundColor: colors.dark.secondary,
            color: colors.dark.secondaryForeground,
          },
        },
        ':hover:not(:disabled)': {
          opacity: 0.8,
        },
      },
      ghost: {
        backgroundColor: 'transparent',
        selectors: {
          '[data-theme="light"] &': {
            color: colors.light.foreground,
          },
          '[data-theme="dark"] &': {
            color: colors.dark.foreground,
          },
        },
        ':hover:not(:disabled)': {
          selectors: {
            '[data-theme="light"] &': {
              backgroundColor: colors.light.accent,
            },
            '[data-theme="dark"] &': {
              backgroundColor: colors.dark.accent,
            },
          },
        },
      },
    },
    size: {
      default: {
        height: '2.5rem',
        padding: `0 ${spacing[4]}`,
      },
      sm: {
        height: '2rem',
        padding: `0 ${spacing[3]}`,
        fontSize: '0.75rem',
      },
      lg: {
        height: '3rem',
        padding: `0 ${spacing[6]}`,
        fontSize: '1rem',
      },
      icon: {
        height: '2.5rem',
        width: '2.5rem',
        padding: 0,
      },
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});
