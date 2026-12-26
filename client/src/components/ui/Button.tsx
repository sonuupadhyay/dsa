import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'btn-3d text-white',
        secondary:
          'bg-primary-light text-primary hover:bg-blue-100 border border-blue-200/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_10px_-4px_rgba(37,99,235,0.18)]',
        outline:
          'border border-nsc-border bg-white text-nsc-text hover:bg-primary-surface shadow-[inset_0_1px_0_rgba(255,255,255,1),0_3px_8px_-3px_rgba(23,37,84,0.08)]',
        ghost: 'text-nsc-muted hover:text-nsc-text hover:bg-primary-light/70',
        danger: 'bg-nsc-error text-white hover:bg-red-700',
        dangerOutline:
          'border border-red-200 bg-white text-nsc-error hover:bg-red-50',
      },
      size: {
        sm: 'h-9 px-3 text-xs',
        md: 'h-10 px-4',
        lg: 'h-11 px-5 text-base',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
);
Button.displayName = 'Button';
