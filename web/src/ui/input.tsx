import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '../utils/cn';
import { input } from './input.css';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(input, className)}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
