'use client'

import Link from 'next/link'
import { faComments, faStar, faWallet } from '@fortawesome/free-solid-svg-icons'
import { OwnerDashboard } from '@/types/dashboard'
import { useDashboard, useMoney } from '@/lib/dashboard'
import { DashboardError, DashboardSkeleton, DataTable, Empty, KpiCard, PageHeader, Panel, StatusPill } from '@/components/dashboard/ui'
import { AnalyticsBody, KpiRow, LiveStrip } from '@/components/dashboard/sections'

export default function Page() {
  const { data, isLoading, isError, refetch, days, setDays } = useDashboard<OwnerDashboard>('store-manager')
  const money = useMoney()

  return (
    <div className="space-y-6">
      <PageHeader title="Store dashboard" subtitle="Sales and orders for the restaurants you manage." days={days} onDaysChange={setDays} />
      {isLoading ? <DashboardSkeleton /> : isError || !data ? <DashboardError onRetry={() => refetch()} /> : data.restaurants.length === 0 ? (
        <Panel title="No restaurants"><Empty message="There are no restaurants linked to your account yet." /></Panel>
      ) : (
        <>
          <LiveStrip live={data.live_orders} />
          <KpiRow data={data} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard label="Net earnings" icon={faWallet} value={money(data.finance.net_earnings)} hint={`${money(data.finance.gross_sales)} sales − ${money(data.finance.commission)} commission`} />
            <KpiCard label="Average rating" icon={faStar} value={data.reviews.average_rating ? data.reviews.average_rating.toFixed(2) : '—'} hint={`${data.reviews.total} reviews`} />
            <KpiCard label="Reviews awaiting reply" icon={faComments} value={String(data.reviews.awaiting_reply)} hint="Replying builds customer trust" />
          </div>
          <AnalyticsBody data={data} restaurantsTitle="Restaurant performance" />
          <Panel title="Your restaurants">
            <DataTable
              empty="No restaurants."
              columns={[{ key: 'name', label: 'Restaurant' }, { key: 'status', label: 'Status' }, { key: 'open', label: 'Open' }, { key: 'rating', label: 'Rating', align: 'right' }, { key: 'orders', label: 'Orders', align: 'right' }, { key: 'revenue', label: 'Revenue', align: 'right' }]}
              rows={data.restaurants.map((r) => ({
                name: <Link href={`/store_manager/restaurants/${r.restaurant_id}`} className="font-medium text-brand-700 dark:text-brand-300">{r.name}</Link>,
                status: <StatusPill status={r.status} />,
                open: r.is_open ? 'Open' : 'Closed',
                rating: r.review_count ? `${r.rating.toFixed(1)} (${r.review_count})` : '—',
                orders: r.orders,
                revenue: money(r.revenue),
              }))}
            />
          </Panel>
        </>
      )}
    </div>
  )
}
