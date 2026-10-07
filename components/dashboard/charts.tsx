'use client'

import { useState } from 'react'
import { HourPoint, StatusCount, TimePoint } from '@/types/dashboard'
import { statusLabel } from '@/lib/dashboard'
import { Empty } from './ui'

const niceMax = (v: number) => {
  if (v <= 0) return 1
  const pow = 10 ** Math.floor(Math.log10(v))
  const n = v / pow
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow
}

const shortDate = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** Area chart of one metric over days, with a hover crosshair + tooltip. */
export function TrendChart({ data, metric, money }: {
  data: TimePoint[]
  metric: 'revenue' | 'orders'
  money: (v: number, compact?: boolean) => string
}) {
  const format = (v: number) => (metric === 'revenue' ? money(v, true) : String(Math.round(v)))
  const [hover, setHover] = useState<number | null>(null)
  const W = 640, H = 240, L = 48, R = 12, T = 12, B = 28
  const values = data.map((d) => d[metric])
  if (!data.length || values.every((v) => v === 0)) return <Empty message="No orders in this period yet." />

  const max = niceMax(Math.max(...values))
  const x = (i: number) => L + (data.length === 1 ? (W - L - R) / 2 : (i / (data.length - 1)) * (W - L - R))
  const y = (v: number) => T + (1 - v / max) * (H - T - B)
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d[metric]).toFixed(1)}`).join(' ')
  const area = `${line} L${x(data.length - 1)},${H - B} L${x(0)},${H - B} Z`
  const ticks = [0, 0.5, 1].map((f) => f * max)
  const labelEvery = Math.ceil(data.length / 7)

  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * (W - L - R)
    setHover(Math.max(0, Math.min(data.length - 1, Math.round((px / (W - L - R)) * (data.length - 1)))))
  }

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${metric} per day`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={1} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" className="fill-slate-400 text-[10px]">{format(t)}</text>
          </g>
        ))}
        <path d={area} className="fill-brand-500/15" />
        <path d={line} fill="none" className="stroke-brand-600" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => i % labelEvery === 0 && (
          <text key={d.date} x={x(i)} y={H - 8} textAnchor="middle" className="fill-slate-400 text-[10px]">{shortDate(d.date)}</text>
        ))}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="stroke-slate-300 dark:stroke-slate-600" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(data[hover][metric])} r={4} className="fill-brand-600 stroke-white dark:stroke-slate-900" strokeWidth={2} />
          </g>
        )}
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-2 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs shadow-lg"
          style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > data.length / 2 ? '-110%' : '10%'})` }}
        >
          <div className="font-semibold">{shortDate(data[hover].date)}</div>
          <div>Revenue: {money(data[hover].revenue)}</div>
          <div>Orders: {data[hover].orders}</div>
        </div>
      )}
    </div>
  )
}

/** Orders by hour of day - shows the rush hours. */
export function HourlyBars({ data }: { data: HourPoint[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...data.map((d) => d.orders), 0)
  if (!max) return <Empty message="No orders in this period yet." />
  const fmt = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`
  return (
    <div>
      <div className="flex items-end gap-[3px] h-36" role="img" aria-label="Orders by hour of day">
        {data.map((d) => (
          <div key={d.hour} className="flex-1 h-full flex items-end relative" onMouseEnter={() => setHover(d.hour)} onMouseLeave={() => setHover(null)}>
            <div
              className={`w-full rounded-t-[3px] ${hover === d.hour ? 'bg-brand-600' : 'bg-brand-400/70'}`}
              style={{ height: `${Math.max((d.orders / max) * 100, d.orders ? 3 : 0)}%` }}
            />
            {hover === d.hour && (
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 px-2 py-1 rounded bg-slate-900 text-white text-[11px] whitespace-nowrap z-10">
                {fmt(d.hour)} · {d.orders} orders
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-1 text-[10px] text-slate-400"><span>12am</span><span>6am</span><span>12pm</span><span>6pm</span><span>11pm</span></div>
    </div>
  )
}

const STATUS_BAR: Record<string, string> = {
  delivered: 'bg-emerald-500',
  cancelled: 'bg-red-500', rejected: 'bg-red-500', failed: 'bg-red-500',
  refunded: 'bg-slate-400',
  pending: 'bg-amber-500',
}

/** Horizontal bars of orders per status - labelled, so no legend needed. */
export function StatusBars({ data }: { data: StatusCount[] }) {
  const total = data.reduce((s, d) => s + d.count, 0)
  if (!total) return <Empty message="No orders in this period yet." />
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.status}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-slate-700 dark:text-slate-200">{statusLabel(d.status)}</span>
            <span className="tabular-nums text-slate-500">{d.count} · {((d.count / total) * 100).toFixed(0)}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className={`h-full rounded-full ${STATUS_BAR[d.status] ?? 'bg-sky-500'}`} style={{ width: `${(d.count / total) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
