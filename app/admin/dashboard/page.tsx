'use client'

import Link from 'next/link'
import { faCoins, faMapMarkerAlt, faStore } from '@fortawesome/free-solid-svg-icons'
import { AdminDashboard } from '@/types/dashboard'
import { useDashboard, useMoney } from '@/lib/dashboard'
import { DashboardError, DashboardSkeleton, DataTable, Empty, KpiCard, PageHeader, Panel } from '@/components/dashboard/ui'
import { AnalyticsBody, KpiRow, LiveStrip } from '@/components/dashboard/sections'

export default function Page() {
  const { data, isLoading, isError, refetch, days, setDays } = useDashboard<AdminDashboard>('admin')
  const money = useMoney()

  return (
    <div className="space-y-6">
      <PageHeader title="Regional dashboard" subtitle="Performance of the regions you manage." days={days} onDaysChange={setDays} />
      {isLoading ? <DashboardSkeleton /> : isError || !data ? <DashboardError onRetry={() => refetch()} /> : data.regions.length === 0 ? (
        <Panel title="No region assigned"><Empty message="You haven't been assigned to a region yet. Ask a super admin to add you to one." /></Panel>
      ) : (
        <>
          <LiveStrip live={data.live_orders} />
          <KpiRow data={data} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard label="Commission earned" icon={faCoins} value={money(data.commission_earned)} hint="Delivered sales × each restaurant's rate" />
            <KpiCard label="Restaurants" icon={faStore} value={String(data.restaurants.total)} hint={`${data.restaurants.open_now} open now`} />
            <KpiCard label="Regions" icon={faMapMarkerAlt} value={String(data.regions.length)} hint={data.regions.map((r) => r.code).join(', ')} />
          </div>
          <Panel title="Restaurants awaiting approval" action={<Link href="/admin/restaurants" className="text-xs font-medium text-brand-600">Manage →</Link>}>
            <DataTable
              empty="Nothing waiting for review."
              columns={[{ key: 'name', label: 'Restaurant' }, { key: 'submitted', label: 'Submitted', align: 'right' }]}
              rows={data.pending_approvals.map((p) => ({
                name: <Link href={`/admin/restaurants/${p.restaurant_id}`} className="font-medium text-brand-700 dark:text-brand-300">{p.name}</Link>,
                submitted: p.submitted_at ? new Date(p.submitted_at).toLocaleDateString() : '—',
              }))}
            />
          </Panel>
          <AnalyticsBody data={data} />
          <Panel title="Your regions">
            <DataTable
              empty="No regions."
              columns={[{ key: 'name', label: 'Region' }, { key: 'restaurants', label: 'Restaurants', align: 'right' }, { key: 'orders', label: 'Orders', align: 'right' }, { key: 'revenue', label: 'Revenue', align: 'right' }]}
              rows={data.regions.map((r) => ({ name: `${r.name} (${r.code})`, restaurants: r.restaurants, orders: r.orders, revenue: money(r.revenue) }))}
            />
          </Panel>
        </>
      )}
    </div>
  )
}
