import { style } from '@vanilla-extract/css';

export const badge = style({
  position: 'absolute',
  top: '4px',
  right: '4px',
  width: '10px',
  height: '10px',
  borderRadius: '50%',
  backgroundColor: '#ef4444',
  border: '2px solid white',
  selectors: {
    '[data-theme="dark"] &': {
      borderColor: '#09090b',
    },
  },
});
