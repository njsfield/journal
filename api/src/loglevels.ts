import { LogLevel } from '@nestjs/common';

export const getLogLevels = (level?: string): LogLevel[] => {
  switch (level) {
    case 'debug':
      return ['log', 'error', 'warn', 'debug', 'verbose'];
    case 'verbose':
      return ['log', 'error', 'warn', 'verbose'];
    case 'warn':
      return ['error', 'warn'];
    case 'error':
      return ['error'];
    default:
      return ['log', 'error', 'warn'];
  }
};
