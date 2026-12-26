import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { FieldError, Input, Label } from '@/components/ui/FormControls';
import { authService } from '@/services/auth.service';
import { extractErrorMessage } from '@/lib/utils';

const schema = z.object({
  identifier: z.string().trim().min(5, 'Enter your registered email or mobile number.'),
});

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ identifier: string }>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: { identifier: string }) => {
    setError(null);
    try {
      const res = await authService.forgotPassword(values.identifier);
      const data = res.data as { devOtp?: string } | undefined;
      navigate('/reset-password', {
        state: { identifier: values.identifier, devOtp: data?.devOtp },
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to send password reset OTP.'));
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your registered email or mobile number to receive a reset OTP."
    >
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="identifier" required>
            Email or Mobile Number
          </Label>
          <Input
            id="identifier"
            placeholder="rahul@example.com or 9876543210"
            error={errors.identifier?.message}
            {...register('identifier')}
          />
          <FieldError message={errors.identifier?.message} />
        </div>
        <Button type="submit" className="w-full" size="lg" isLoading={isSubmitting}>
          Send Reset OTP
        </Button>
      </form>
      <p className="mt-5 text-center text-xs text-nsc-muted">
        Remembered your password?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}
