'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/components/request'; 
import { generatePalette } from '../lib/colorGenerator';
import { Modules } from '../types/config'
import { useConfigStore } from '@/store/config';
import { useShallow } from 'zustand/react/shallow'

const DEFAULT_COLOR = '#00796B';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { setConfig } = useConfigStore(useShallow(state => ({ setConfig: state.setConfig })));
  const { data: config } = useQuery<Modules>({
    queryKey: ['modules'], 
    queryFn: async () => {
      const res = await api.get('/config');
      return res.data;
    },
    staleTime: 1000 * 60 * 10,
  });

  const primaryColor = config?.theme || DEFAULT_COLOR;

  useEffect(() => {
    const root = document.documentElement;
    const palette = generatePalette(primaryColor);
    Object.entries(palette).forEach(([shade, value]) => {
      root.style.setProperty(`--color-brand-${shade}`, value);
    });
    setConfig(config!);
  }, [primaryColor, config]);

  return <>{children}</>;
}