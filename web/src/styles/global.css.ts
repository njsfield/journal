import { globalStyle } from '@vanilla-extract/css';
import { colors, typography } from './tokens.css';

globalStyle('html, body, #root', {
  margin: 0,
  padding: 0,
  fontFamily: typography.fontFamily.sans,
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'grayscale',
});

globalStyle('html[data-theme="light"]', {
  backgroundColor: colors.light.background,
  color: colors.light.foreground,
});

globalStyle('html[data-theme="dark"]', {
  backgroundColor: colors.dark.background,
  color: colors.dark.foreground,
});

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
});
