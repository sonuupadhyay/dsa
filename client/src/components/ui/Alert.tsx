import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Alert({
  variant = 'info',
  title,
  children,
  className,
}: {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const config = {
    info: {
      classes: 'border-blue-200 bg-primary-light text-nsc-text',
      icon: <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />,
    },
    success: {
      classes: 'border-green-200 bg-green-50 text-green-900',
      icon: <CheckCircle2 className="h-4 w-4 text-nsc-success shrink-0 mt-0.5" />,
    },
    warning: {
      classes: 'border-amber-200 bg-amber-50 text-amber-900',
      icon: <AlertTriangle className="h-4 w-4 text-nsc-warning shrink-0 mt-0.5" />,
    },
    error: {
      classes: 'border-red-200 bg-red-50 text-red-900',
      icon: <AlertCircle className="h-4 w-4 text-nsc-error shrink-0 mt-0.5" />,
    },
  }[variant];

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm',
        config.classes,
        className
      )}
    >
      {config.icon}
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold text-xs mb-0.5">{title}</p>}
        <div className="text-xs leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
