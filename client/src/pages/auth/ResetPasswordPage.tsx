import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { FieldError, Input, Label } from '@/components/ui/FormControls';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/lib/utils';

const schema = z
  .object({
    identifier: z.string().trim().min(5, 'Identifier is required.'),
    code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit OTP.'),
    newPassword: z
      .string()
      .min(8, 'Minimum 8 characters.')
      .regex(/[A-Z]/, 'Include 1 uppercase letter.')
      .regex(/[a-z]/, 'Include 1 lowercase letter.')
      .regex(/\d/, 'Include 1 number.')
      .regex(/[^A-Za-z0-9]/, 'Include 1 special character.'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const navState = (location.state as { identifier?: string; devOtp?: string } | null) || {};
  const initialId = navState.identifier || '';
  const initialDevOtp = navState.devOtp || '';
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: initialId, code: initialDevOtp },
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    setSuccess(null);
    try {
      await authService.resetPassword(values);
      setSuccess('Password reset successful. Redirecting to login...');
      window.setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not reset password.'));
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Verify your OTP and choose a strong new password."
    >
      {initialDevOtp && (
        <Alert variant="info" className="mb-4" title="Reset OTP (Development Mode)">
          Auto-filled code:{' '}
          <strong className="tracking-widest text-primary tabular-nums">{initialDevOtp}</strong>
        </Alert>
      )}
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-4">
          {success}
        </Alert>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="identifier" required>
            Email or Mobile Number
          </Label>
          <Input id="identifier" error={errors.identifier?.message} {...register('identifier')} />
          <FieldError message={errors.identifier?.message} />
        </div>
        <div>
          <Label htmlFor="code" required>
            6-Digit OTP
          </Label>
          <Input
            id="code"
            inputMode="numeric"
            maxLength={6}
            placeholder="123456"
            error={errors.code?.message}
            {...register('code')}
          />
          <FieldError message={errors.code?.message} />
        </div>
        <div>
          <Label htmlFor="newPassword" required>
            New Password
          </Label>
          <Input
            id="newPassword"
            type="password"
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />
          <FieldError message={errors.newPassword?.message} />
        </div>
        <div>
          <Label htmlFor="confirmPassword" required>
            Confirm New Password
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>
        <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
          Reset Password
        </Button>
      </form>
      <p className="mt-5 text-center text-xs text-nsc-muted">
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
