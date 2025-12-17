import { style } from '@vanilla-extract/css';
import { spacing } from '../styles/tokens.css';

export const label = style({
  fontSize: '0.875rem',
  fontWeight: 500,
  lineHeight: 1,
  marginBottom: spacing[2],
  display: 'block',
  cursor: 'pointer',
  selectors: {
    '&[data-disabled]': {
      cursor: 'not-allowed',
      opacity: 0.7,
    },
  },
});
