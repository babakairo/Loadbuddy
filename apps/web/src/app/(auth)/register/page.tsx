'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2, Truck, Package, Shield } from 'lucide-react';

import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import type { Role, RegisterForm } from '@/types';

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional(),
  password: z.string().min(8, 'At least 8 characters').regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Must include uppercase, lowercase and number',
  ),
  role: z.enum(['SHIPPER', 'TRANSPORTER'] as const),
});

type RegisterFormData = z.infer<typeof registerSchema>;

const ROLE_OPTIONS: { value: 'SHIPPER' | 'TRANSPORTER'; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'SHIPPER',
    label: 'Shipper',
    description: 'I have cargo to transport',
    icon: <Package className="h-5 w-5" />,
  },
  {
    value: 'TRANSPORTER',
    label: 'Transporter',
    description: 'I own vehicles and transport cargo',
    icon: <Truck className="h-5 w-5" />,
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'SHIPPER' },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values: RegisterFormData) => {
    try {
      const { data } = await authApi.register(values);
      const { user, accessToken, refreshToken } = data.data;

      setAuth(user, accessToken, refreshToken);
      toast.success('Account created! Welcome to Loadbuddy.');

      router.push(user.role === 'TRANSPORTER' ? '/transporter' : '/shipper');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  return (
    <div className="card p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Create your account</h1>
        <p className="text-sm text-gray-500 mt-1">Join Zimbabwe&apos;s fastest-growing logistics marketplace</p>
      </div>

      {/* Role selector */}
      <div className="mb-5">
        <label className="label">I am a...</label>
        <div className="grid grid-cols-2 gap-3">
          {ROLE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setValue('role', opt.value)}
              className={cn(
                'flex flex-col items-center gap-2 rounded-lg border-2 p-3 text-center transition-all',
                selectedRole === opt.value
                  ? 'border-brand-600 bg-brand-50 text-brand-800'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300',
              )}
            >
              <div className={cn(
                'rounded-lg p-1.5',
                selectedRole === opt.value ? 'bg-brand-100 text-brand-700' : 'bg-gray-100',
              )}>
                {opt.icon}
              </div>
              <div>
                <div className="text-sm font-semibold">{opt.label}</div>
                <div className="text-xs opacity-75">{opt.description}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">First name</label>
            <input className="input" placeholder="Tinashe" {...register('firstName')} />
            {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="label">Last name</label>
            <input className="input" placeholder="Moyo" {...register('lastName')} />
            {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName.message}</p>}
          </div>
        </div>

        <div>
          <label className="label">Email address</label>
          <input
            type="email"
            className="input"
            placeholder="you@company.co.zw"
            {...register('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="label">Phone number <span className="text-gray-400 font-normal">(optional)</span></label>
          <input
            className="input"
            placeholder="+263 77 1 234 567"
            {...register('phone')}
          />
        </div>

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              className="input pr-10"
              placeholder="Min. 8 characters"
              {...register('password')}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full mt-2">
          {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account...</> : 'Create account'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-brand-700 hover:text-brand-800">Sign in</Link>
      </p>
    </div>
  );
}
