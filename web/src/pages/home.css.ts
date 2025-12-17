import { style } from '@vanilla-extract/css';
import { spacing } from '../styles/tokens.css';

export const homeContainer = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
  padding: spacing[8],
});

export const userInfo = style({
  display: 'flex',
  flexDirection: 'column',
  gap: spacing[2],
  fontSize: '1.5rem',
});
