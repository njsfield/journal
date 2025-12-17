import { HTMLAttributes } from 'react';
import { cn } from '../utils/cn';
import { spinner } from './spinner.css';

export type SpinnerProps = HTMLAttributes<HTMLDivElement>;

export function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <div
      className={cn(spinner, className)}
      role="status"
      aria-label="Loading"
      {...props}
    />
  );
}
