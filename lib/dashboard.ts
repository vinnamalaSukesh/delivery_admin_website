import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import api from '@/components/request'
import { useConfigStore } from '@/store/config'

export type DashboardRole = 'super-admin' | 'admin' | 'seller' | 'store-manager'

export const RANGES = [
  { label: '7 days', value: 7 },
  { label: '30 days', value: 30 },
  { label: '90 days', value: 90 },
]

export function useDashboard<T>(role: DashboardRole) {
  const [days, setDays] = useState(7)
  const query = useQuery<T>({
    queryKey: ['dashboard', role, days],
    queryFn: async () => (await api.get(`/dashboard/${role}`, { params: { days } })).data,
    staleTime: 60_000,
    refetchInterval: 60_000,
  })
  return { ...query, days, setDays }
}

export function useMoney() {
  const currency = useConfigStore((s) => s.config?.currency) || 'INR'
  return (value: number, compact = false) =>
    new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: compact ? 1 : 0,
      notation: compact ? 'compact' : 'standard',
    }).format(value || 0)
}

export const formatNumber = (n: number) => new Intl.NumberFormat().format(n || 0)

/** % change vs previous period; null when there's nothing to compare against. */
export function percentChange(current: number, previous: number): number | null {
  if (!previous) return current ? null : 0
  return ((current - previous) / previous) * 100
}

export const statusLabel = (s: string) => s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
