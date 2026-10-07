import { TrendingUp, ShoppingBag, Wallet, Star, Bell, Search, LayoutDashboard, UtensilsCrossed, BarChart3, Tag, Settings } from "lucide-react";

const BARS = [38, 52, 44, 68, 58, 82, 74, 92, 70, 88, 96, 78];
const ORDERS = [
  { id: "#4821", name: "Paneer Bowl x2", status: "Preparing", amt: "₹640", tone: "bg-brand2-100 text-brand2-700" },
  { id: "#4820", name: "Millet Khichdi", status: "On the way", amt: "₹320", tone: "bg-brand-100 text-brand-700" },
  { id: "#4819", name: "Sattvic Thali", status: "Delivered", amt: "₹480", tone: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
];
const KPIS = [
  { label: "Revenue", value: "₹1.84L", delta: "+18%", icon: Wallet },
  { label: "Orders", value: "1,248", delta: "+9%", icon: ShoppingBag },
  { label: "Rating", value: "4.8", delta: "+0.2", icon: Star },
];

/** Pure-markup dashboard preview. Follows the theme colour and dark mode; no image needed. */
export default function DashboardMock() {
  const icons = [LayoutDashboard, UtensilsCrossed, BarChart3, Tag, Settings];
  return (
    <div className="flex overflow-hidden rounded-[1.4rem] bg-slate-50 text-left ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      {/* sidebar */}
      <div className="hidden w-12 shrink-0 flex-col items-center gap-3 border-e border-slate-200 bg-white py-4 dark:border-slate-800 dark:bg-slate-950 sm:flex">
        <div className="mb-1 h-7 w-7 rounded-lg bg-gradient-to-br from-brand-400 to-brand-700" />
        {icons.map((I, i) => (
          <span key={i} className={`flex h-8 w-8 items-center justify-center rounded-lg ${i === 0 ? "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300" : "text-slate-400"}`}>
            <I size={15} />
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1 p-3 md:p-4">
        {/* top bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-[10px] text-slate-400 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
            <Search size={11} /> <span className="truncate">Search orders, dishes…</span>
          </div>
          <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-white ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
            <Bell size={12} className="text-slate-500" />
            <span className="absolute end-1 top-1 h-1.5 w-1.5 rounded-full bg-brand2-500" />
          </span>
          <span className="h-7 w-7 rounded-full bg-gradient-to-br from-brand2-300 to-brand2-600" />
        </div>

        {/* KPIs */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {KPIS.map((k) => (
            <div key={k.label} className="rounded-xl bg-white p-2.5 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">{k.label}</span>
                <k.icon size={11} className="text-brand-600" />
              </div>
              <p className="mt-1 text-sm font-black text-slate-900 dark:text-white md:text-lg">{k.value}</p>
              <p className="flex items-center gap-0.5 text-[9px] font-bold text-emerald-600"><TrendingUp size={9} />{k.delta}</p>
            </div>
          ))}
        </div>

        {/* chart + orders */}
        <div className="mt-2 grid gap-2 md:grid-cols-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800 md:col-span-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">Sales this year</span>
              <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[9px] font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">Monthly</span>
            </div>
            <div className="relative mt-3 flex h-24 items-end gap-1.5 md:h-28">
              {BARS.map((h, i) => (
                <div key={i} className="bar flex-1 rounded-t-md bg-gradient-to-t from-brand-600 to-brand-400" style={{ height: `${h}%`, animationDelay: `${i * 60}ms`, opacity: i === 10 ? 1 : 0.55 }} />
              ))}
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 120 100" preserveAspectRatio="none" fill="none">
                <path pathLength={1} className="line-draw" d="M4 70 L14 55 L24 62 L34 40 L44 48 L54 26 L64 32 L74 16 L84 36 L94 20 L104 8 L114 24" stroke="var(--color-brand2-500)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800 md:col-span-2">
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-200">Live orders</span>
            <ul className="mt-2 space-y-2">
              {ORDERS.map((o, i) => (
                <li key={o.id} className="slide-in flex items-center gap-2" style={{ animationDelay: `${600 + i * 150}ms` }}>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[8px] font-black text-slate-500 dark:bg-slate-800">{o.id.slice(1)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-semibold text-slate-800 dark:text-slate-100">{o.name}</p>
                    <span className={`inline-block rounded-full px-1.5 text-[8px] font-bold ${o.tone}`}>{o.status}</span>
                  </div>
                  <span className="text-[10px] font-black text-slate-700 dark:text-slate-200">{o.amt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
