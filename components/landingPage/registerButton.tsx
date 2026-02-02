'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { ArrowRight } from 'lucide-react';

export default function RegisterButton() {
  const { user } = useAuthStore();
  const router = useRouter();

  const handleRegister = () => {
    if (user?.phone) {
      router.push('/seller/dashboard');
    } else {
      router.push('/login');
    }
  };

  return (
    <button 
      onClick={handleRegister}
      className="px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl flex items-center justify-center transition-all transform hover:scale-105 shadow-xl shadow-brand-600 dark:shadow-brand-900"
    >
      Register Restaurant Now
      <ArrowRight className="ml-2 w-5 h-5" />
    </button>
  );
}