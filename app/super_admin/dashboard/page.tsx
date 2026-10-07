'use client'

import { faCoins, faMotorcycle, faStore, faUsers } from '@fortawesome/free-solid-svg-icons'
import { SuperAdminDashboard } from '@/types/dashboard'
import { formatNumber, useDashboard, useMoney } from '@/lib/dashboard'
import { DashboardError, DashboardSkeleton, DataTable, KpiCard, PageHeader, Panel, StatusPill } from '@/components/dashboard/ui'
import { AnalyticsBody, KpiRow, LiveStrip } from '@/components/dashboard/sections'

export default function Page() {
  const { data, isLoading, isError, refetch, days, setDays } = useDashboard<SuperAdminDashboard>('super-admin')
  const money = useMoney()

  return (
    <div className="space-y-6">
      <PageHeader title="Platform dashboard" subtitle="Orders, partners and regions across the whole platform." days={days} onDaysChange={setDays} />
      {isLoading ? <DashboardSkeleton /> : isError || !data ? <DashboardError onRetry={() => refetch()} /> : (
        <>
          <LiveStrip live={data.live_orders} />
          <KpiRow data={data} />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard label="Commission earned" icon={faCoins} value={money(data.platform.commission_earned)} hint="Delivered sales × each restaurant's rate" />
            <KpiCard label="Customers" icon={faUsers} value={formatNumber(data.platform.customers)} hint={`${formatNumber(data.platform.new_customers)} new in this period`} />
            <KpiCard label="Restaurants" icon={faStore} value={formatNumber(data.platform.restaurants)}
              hint={`${data.platform.restaurants_open_now} open now · ${data.platform.pending_onboarding} awaiting approval`} />
            <KpiCard label="Delivery partners" icon={faMotorcycle} value={formatNumber(data.platform.delivery_partners.total)}
              hint={`${data.platform.delivery_partners.available} available · ${data.platform.delivery_partners.kyc_pending} KYC pending`} />
          </div>
          <AnalyticsBody data={data} />
          <div className="grid lg:grid-cols-2 gap-4">
            <Panel title="Regions leaderboard">
              <DataTable
                empty="No regions configured yet."
                columns={[{ key: 'name', label: 'Region' }, { key: 'restaurants', label: 'Restaurants', align: 'right' }, { key: 'orders', label: 'Orders', align: 'right' }, { key: 'revenue', label: 'Revenue', align: 'right' }]}
                rows={data.regions.map((r) => ({
                  name: <span>{r.name} <span className="text-xs text-slate-400">{r.code}{!r.is_active && ' · inactive'}</span></span>,
                  restaurants: r.restaurants, orders: r.orders, revenue: money(r.revenue),
                }))}
              />
            </Panel>
            <Panel title="Recent admin activity">
              <DataTable
                empty="No admin actions recorded yet."
                columns={[{ key: 'who', label: 'Who' }, { key: 'what', label: 'What' }]}
                rows={data.recent_activity.map((a) => ({
                  who: <span>{a.actor} <StatusPill status={a.role} /></span>, what: a.description,
                }))}
              />
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}
