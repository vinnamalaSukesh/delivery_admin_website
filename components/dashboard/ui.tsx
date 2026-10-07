'use client'

import { ReactNode } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { IconDefinition, faArrowDown, faArrowUp, faMinus } from '@fortawesome/free-solid-svg-icons'
import { RANGES, percentChange, statusLabel } from '@/lib/dashboard'

export function PageHeader({ title, subtitle, days, onDaysChange }: {
  title: string
  subtitle: string
  days: number
  onDaysChange: (d: number) => void
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
      <div role="group" aria-label="Date range" className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1">
        {RANGES.map((r) => (
          <button
            key={r.value}
            onClick={() => onDaysChange(r.value)}
            aria-pressed={days === r.value}
            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
              days === r.value ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Panel({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-5 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function KpiCard({ label, value, icon, current, previous, invertDelta = false, hint }: {
  label: string
  value: string
  icon: IconDefinition
  current?: number
  previous?: number
  /** true when a rise is bad (e.g. cancellations) */
  invertDelta?: boolean
  hint?: string
}) {
  const change = current !== undefined && previous !== undefined ? percentChange(current, previous) : undefined
  const good = change === undefined || change === null || change === 0 ? null : (change > 0) !== invertDelta
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
        <span className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center">
          <FontAwesomeIcon icon={icon} />
        </span>
      </div>
      <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{value}</div>
      <div className="mt-1 text-xs min-h-4 text-slate-500 dark:text-slate-400">
        {change === undefined ? hint : change === null ? 'No prior data' : (
          <span className={`inline-flex items-center gap-1 font-medium ${good === null ? '' : good ? 'text-emerald-600' : 'text-red-600'}`}>
            <FontAwesomeIcon icon={change === 0 ? faMinus : change > 0 ? faArrowUp : faArrowDown} className="text-[10px]" />
            {Math.abs(change).toFixed(1)}%
            <span className="font-normal text-slate-500 dark:text-slate-400">vs previous period</span>
          </span>
        )}
      </div>
    </div>
  )
}

const STATUS_STYLES: Record<string, string> = {
  delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  failed: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  refunded: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status] ?? 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'}`}>
      {statusLabel(status)}
    </span>
  )
}

export function Empty({ message }: { message: string }) {
  return <p className="py-8 text-center text-sm text-slate-400">{message}</p>
}

export function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800" />)}
      </div>
      <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  )
}

export function DashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="py-20 text-center">
      <p className="text-red-500 mb-3">Couldn&apos;t load the dashboard.</p>
      <button onClick={onRetry} className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium">Retry</button>
    </div>
  )
}

export function DataTable({ columns, rows, empty }: {
  columns: { key: string; label: string; align?: 'right' }[]
  rows: Record<string, ReactNode>[]
  empty: string
}) {
  if (!rows.length) return <Empty message={empty} />
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
            {columns.map((c) => <th key={c.key} className={`px-1 py-2 font-semibold ${c.align === 'right' ? 'text-right' : ''}`}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-slate-50 dark:border-slate-800/60 last:border-0">
              {columns.map((c) => (
                <td key={c.key} className={`px-1 py-2.5 text-slate-700 dark:text-slate-200 ${c.align === 'right' ? 'text-right tabular-nums' : ''}`}>{row[c.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
