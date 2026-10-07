'use client'

import { useState } from 'react'
import { faBan, faCoins, faReceipt, faShoppingBag } from '@fortawesome/free-solid-svg-icons'
import { OrderAnalytics } from '@/types/dashboard'
import { formatNumber, useMoney } from '@/lib/dashboard'
import { DataTable, KpiCard, Panel, StatusPill, Empty } from './ui'
import { HourlyBars, StatusBars, TrendChart } from './charts'

export function KpiRow({ data }: { data: OrderAnalytics }) {
  const money = useMoney()
  const { kpis: k, previous_kpis: p } = data
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <KpiCard label="Revenue" icon={faCoins} value={money(k.revenue)} current={k.revenue} previous={p.revenue} />
      <KpiCard label="Orders" icon={faReceipt} value={formatNumber(k.orders)} current={k.orders} previous={p.orders} />
      <KpiCard label="Avg. order value" icon={faShoppingBag} value={money(k.avg_order_value)} current={k.avg_order_value} previous={p.avg_order_value} />
      <KpiCard label="Cancellation rate" icon={faBan} value={`${k.cancel_rate}%`} current={k.cancel_rate} previous={p.cancel_rate} invertDelta />
    </div>
  )
}

export function LiveStrip({ live }: { live: Record<string, number> }) {
  const entries = Object.entries(live)
  const total = entries.reduce((s, [, n]) => s + n, 0)
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-3 rounded-xl bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-800 text-sm">
      <span className="font-semibold text-brand-700 dark:text-brand-300">{total} live {total === 1 ? 'order' : 'orders'}</span>
      {entries.map(([status, n]) => (
        <span key={status} className="flex items-center gap-1.5"><StatusPill status={status} /><span className="tabular-nums text-slate-600 dark:text-slate-300">{n}</span></span>
      ))}
      {!total && <span className="text-slate-500">Nothing in progress right now.</span>}
    </div>
  )
}

export function TrendPanel({ data }: { data: OrderAnalytics }) {
  const [metric, setMetric] = useState<'revenue' | 'orders'>('revenue')
  const money = useMoney()
  return (
    <Panel
      title={metric === 'revenue' ? 'Revenue (delivered orders)' : 'Orders placed'}
      action={
        <div className="inline-flex rounded-md border border-slate-200 dark:border-slate-700 p-0.5 text-xs">
          {(['revenue', 'orders'] as const).map((m) => (
            <button key={m} onClick={() => setMetric(m)} aria-pressed={metric === m}
              className={`px-2.5 py-1 rounded ${metric === m ? 'bg-brand-600 text-white' : 'text-slate-500'}`}>
              {m === 'revenue' ? 'Revenue' : 'Orders'}
            </button>
          ))}
        </div>
      }
    >
      <TrendChart data={data.timeseries} metric={metric} money={money} />
    </Panel>
  )
}

/** The order-analytics body shared by every role. */
export function AnalyticsBody({ data, restaurantsTitle = 'Top restaurants' }: { data: OrderAnalytics; restaurantsTitle?: string }) {
  const money = useMoney()
  return (
    <>
      <TrendPanel data={data} />
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title="Orders by status"><StatusBars data={data.status_breakdown} /></Panel>
        <Panel title="Busiest hours"><HourlyBars data={data.hourly_orders} /></Panel>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel title={restaurantsTitle}>
          <DataTable
            empty="No delivered orders yet."
            columns={[{ key: 'name', label: 'Restaurant' }, { key: 'orders', label: 'Orders', align: 'right' }, { key: 'revenue', label: 'Revenue', align: 'right' }]}
            rows={data.top_restaurants.map((r) => ({ name: r.name, orders: r.orders, revenue: money(r.revenue) }))}
          />
        </Panel>
        <Panel title="Best-selling items">
          <DataTable
            empty="No items sold in this period."
            columns={[{ key: 'name', label: 'Item' }, { key: 'quantity', label: 'Sold', align: 'right' }, { key: 'revenue', label: 'Revenue', align: 'right' }]}
            rows={data.top_items.map((i) => ({ name: i.name, quantity: i.quantity, revenue: money(i.revenue) }))}
          />
        </Panel>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Panel title="Recent orders" className="lg:col-span-2">
          <DataTable
            empty="No orders yet."
            columns={[{ key: 'restaurant', label: 'Restaurant' }, { key: 'status', label: 'Status' }, { key: 'items', label: 'Items', align: 'right' }, { key: 'total', label: 'Total', align: 'right' }, { key: 'time', label: 'Placed', align: 'right' }]}
            rows={data.recent_orders.map((o) => ({
              restaurant: o.restaurant, status: <StatusPill status={o.status} />, items: o.items, total: money(o.total),
              time: new Date(o.created_at + (o.created_at.endsWith('Z') ? '' : 'Z')).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
            }))}
          />
        </Panel>
        <Panel title="Top delivery partners">
          {data.top_partners.length ? (
            <ul className="space-y-3">
              {data.top_partners.map((p) => (
                <li key={p.partner_id} className="flex items-center justify-between text-sm">
                  <div>
                    <div className="font-medium text-slate-800 dark:text-slate-100">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.city ?? '—'}</div>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <div className="tabular-nums font-semibold text-slate-700 dark:text-slate-200">{p.deliveries} deliveries</div>
                    <div><span className="text-amber-500">★</span> {p.rating.toFixed(1)}</div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty message="No deliveries yet." />}
        </Panel>
      </div>
    </>
  )
}
