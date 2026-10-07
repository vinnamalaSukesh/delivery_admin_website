export interface Kpis {
  orders: number
  delivered: number
  cancelled: number
  active: number
  revenue: number
  avg_order_value: number
  cancel_rate: number
}

export interface TimePoint { date: string; orders: number; revenue: number }
export interface StatusCount { status: string; count: number }
export interface HourPoint { hour: number; orders: number }
export interface TopItem { name: string; quantity: number; revenue: number }
export interface TopRestaurant { restaurant_id: string; name: string; orders: number; delivered: number; revenue: number }
export interface RecentOrder { id: string; restaurant: string; status: string; total: number; items: number; created_at: string }
export interface TopPartner { partner_id: string; name: string; city: string | null; rating: number; deliveries: number }

export interface OrderAnalytics {
  range_days: number
  kpis: Kpis
  previous_kpis: Kpis
  live_orders: Record<string, number>
  timeseries: TimePoint[]
  status_breakdown: StatusCount[]
  hourly_orders: HourPoint[]
  top_items: TopItem[]
  top_restaurants: TopRestaurant[]
  recent_orders: RecentOrder[]
  top_partners: TopPartner[]
}

export interface RegionRow {
  region_id: string
  name: string
  code: string
  is_active: boolean
  admins?: number
  restaurants: number
  orders: number
  revenue: number
}

export interface SuperAdminDashboard extends OrderAnalytics {
  platform: {
    customers: number
    new_customers: number
    sellers: number
    admins: number
    regions: number
    active_regions: number
    restaurants: number
    restaurants_by_status: Record<string, number>
    restaurants_open_now: number
    pending_onboarding: number
    commission_earned: number
    delivery_partners: { total: number; available: number; suspended: number; kyc_pending: number }
  }
  regions: RegionRow[]
  recent_activity: { id: string; actor: string; role: string; description: string; created_at: string }[]
}

export interface AdminDashboard extends OrderAnalytics {
  regions: RegionRow[]
  restaurants: { total: number; open_now: number; by_status: Record<string, number> }
  pending_approvals: { restaurant_id: string; name: string; submitted_at: string | null }[]
  commission_earned: number
}

export interface OwnerRestaurantRow {
  restaurant_id: string
  name: string
  status: string
  is_open: boolean
  rating: number
  review_count: number
  orders: number
  delivered: number
  revenue: number
}

export interface OwnerDashboard extends OrderAnalytics {
  restaurants: OwnerRestaurantRow[]
  finance: { gross_sales: number; commission: number; net_earnings: number }
  reviews: { average_rating: number; total: number; awaiting_reply: number }
}
