'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

interface FormField {
  name: string;
  label: string;
  type: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
  rows?: number;
}

interface AuthFormProps {
  type: 'login' | 'signup';
  onSubmit: (data: any) => Promise<void>;
  loading: boolean;
  error?: string;
}

export function AuthForm({ type, onSubmit, loading, error }: AuthFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm({ mode: 'onChange' });
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 w-full max-w-md mx-auto">
      <h2 className="text-2xl font-heading font-bold text-center mb-6">
        {type === 'login' ? 'Welcome Back' : 'Create Account'}
      </h2>

      {error && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}

      <Input
        label="Full Name"
        placeholder="John Doe"
        {...register('full_name', { required: type === 'signup' ? 'Name required' : false })}
        error={errors.full_name?.message as string}
      />

      <Input
        label="Email"
        type="email"
        placeholder="john@example.com"
        {...register('email', { required: 'Email required' })}
        error={errors.email?.message as string}
      />

      <Input
        label="Password"
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        {...register('password', {
          required: 'Password required',
          minLength: { value: 8, message: 'Min 8 characters' },
        })}
        error={errors.password?.message as string}
      />

      {type === 'signup' && (
        <>
          <Input
            label="Confirm Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            {...register('confirmPassword', {
              required: 'Confirm password',
            })}
            error={errors.confirmPassword?.message as string}
          />

          <Select
            label="I am a"
            value={''}
            onChange={() => {}}
            options={[
              { value: 'patient', label: 'Patient' },
              { value: 'doctor', label: 'Doctor' },
            ]}
          />
        </>
      )}

      <Button type="submit" className="w-full" loading={loading}>
        {loading ? 'Please wait...' : type === 'login' ? 'Sign In' : 'Create Account'}
      </Button>
    </form>
  );
}