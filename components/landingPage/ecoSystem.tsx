import Link from 'next/link';
import {
  ArrowUpRight, LayoutDashboard, Smartphone, Bike, ReceiptText, BarChart3, CalendarCheck, TicketPercent, ShieldCheck,
  Globe2, Store, UserCog, Crown, Briefcase, CheckCircle2, FileText, Rocket, UtensilsCrossed, type LucideIcon,
} from 'lucide-react';
import Reveal from './reveal';
import Faq from './faq';

function Heading({ eyebrow, title, subtitle, light = false }: { eyebrow: string; title: string; subtitle?: string; light?: boolean }) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center md:mb-14">
      <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest md:px-3.5 md:py-1.5 md:text-xs ${light ? 'bg-white/10 text-brand-100' : 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'}`}>
        <span className="h-1.5 w-1.5 rounded-full bg-brand2-500" />{eyebrow}
      </span>
      <h2 className={`mt-4 text-2xl font-black leading-tight tracking-tight sm:text-3xl md:mt-5 md:text-5xl ${light ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{title}</h2>
      {subtitle && <p className={`mt-3 text-sm sm:text-base md:mt-4 md:text-lg ${light ? 'text-brand-100/80' : 'text-slate-600 dark:text-slate-400'}`}>{subtitle}</p>}
    </div>
  );
}

const SNAP = '-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 md:pb-0';
const ITEM = 'w-[80%] shrink-0 snap-center sm:w-[55%] md:w-auto';

/* ---------- Features ---------- */
const FEATURES: { icon: LucideIcon; title: string; desc: string; tone: string; span?: string }[] = [
  { icon: ReceiptText, title: 'Order management', desc: 'Accept, prepare and dispatch delivery and take-away orders from a single live board with instant notifications.', tone: 'hero', span: 'col-span-2 md:row-span-2' },
  { icon: UtensilsCrossed, title: 'Menu & pricing', desc: 'Variants, add-ons, availability toggles and global menus shared across outlets.', tone: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' },
  { icon: CalendarCheck, title: 'Table bookings', desc: 'Let diners reserve tables and manage reservations without phone calls.', tone: 'bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300' },
  { icon: TicketPercent, title: 'Coupons & offers', desc: 'Launch discounts, gift cards and promotions in a few clicks.', tone: 'bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300' },
  { icon: BarChart3, title: 'Analytics', desc: 'Revenue, top dishes and peak hours at a glance.', tone: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' },
  { icon: Globe2, title: 'Regions & cuisines', desc: 'Operate across cities and regions with cuisine and delivery-area controls.', tone: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300', span: 'col-span-2 md:col-span-2' },
  { icon: ShieldCheck, title: 'Audit logs & security', desc: 'Role-based access and a full audit trail of every change.', tone: 'bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300', span: 'col-span-2' },
];

export function Features() {
  return (
    <section id="features" className="relative scroll-mt-24 overflow-hidden bg-gradient-to-b from-white via-brand-50 to-white px-4 py-14 dark:from-slate-950 dark:via-brand-950/30 dark:to-slate-950 md:py-28">
      <div className="relative mx-auto max-w-7xl">
        <Heading eyebrow="Everything you need" title="One platform for the whole restaurant" subtitle="From the first order to the monthly payout, everything lives in one place." />
        <div className="grid grid-cols-2 gap-3 md:auto-rows-[minmax(180px,auto)] md:grid-cols-4 md:gap-5">
          {FEATURES.map((f, i) => {
            const hero = f.tone === 'hero';
            return (
              <Reveal key={f.title} delay={(i % 4) * 70} className={f.span ?? ''}>
                <div className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-4 transition duration-300 hover:-translate-y-1 md:rounded-3xl md:p-7 ${hero ? 'bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-xl shadow-brand-900/20' : 'border border-slate-200 bg-white hover:shadow-xl hover:shadow-brand-900/5 dark:border-slate-800 dark:bg-slate-900'}`}>
                  {hero && <div className="absolute -end-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />}
                  <span className={`relative flex h-10 w-10 items-center justify-center rounded-xl md:h-12 md:w-12 md:rounded-2xl ${hero ? 'bg-white/20 text-white' : f.tone}`}><f.icon size={20} /></span>
                  {hero && <OrderBoard />}
                  <div className={`relative ${hero ? '' : 'mt-4 md:mt-10'}`}>
                    <h3 className={`text-sm font-bold md:text-xl ${hero ? '!text-lg md:!text-3xl' : 'text-slate-900 dark:text-white'}`}>{f.title}</h3>
                    <p className={`mt-1 text-xs leading-relaxed md:mt-2 md:text-sm ${hero ? 'max-w-sm text-white/80 md:text-base' : 'text-slate-600 dark:text-slate-400'}`}>{f.desc}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function OrderBoard() {
  const cols = [
    { t: 'New', n: 3, c: 'bg-brand2-400' },
    { t: 'Preparing', n: 5, c: 'bg-white' },
    { t: 'Ready', n: 2, c: 'bg-emerald-300' },
  ];
  return (
    <div className="relative my-5 grid flex-1 grid-cols-3 gap-2 rounded-2xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur md:my-8 md:gap-3 md:p-4">
      {cols.map((c) => (
        <div key={c.t}>
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white/80 md:text-xs">{c.t}<span className="rounded-full bg-white/20 px-1.5">{c.n}</span></div>
          {Array.from({ length: Math.min(c.n, 3) }).map((_, i) => (
            <div key={i} className="mb-1.5 flex items-center gap-2 rounded-lg bg-white/15 p-1.5 md:p-2">
              <span className={`h-5 w-1 rounded-full ${c.c}`} />
              <span className="space-y-1"><span className="block h-1.5 w-10 rounded bg-white/70 md:w-14" /><span className="block h-1.5 w-6 rounded bg-white/30 md:w-8" /></span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------- Roles ---------- */
const ROLES = [
  { icon: Crown, title: 'Super Admin', desc: 'Full control of the platform: regions, cuisines, coupons, admins, settings and audit logs.', points: ['Global settings & theme', 'Regions & cuisines', 'Audit log'], card: 'bg-gradient-to-br from-slate-800 to-slate-950 text-white' },
  { icon: UserCog, title: 'Admin', desc: 'Oversee restaurants in a region, approve onboarding requests and monitor performance.', points: ['Restaurant approvals', 'Regional dashboard', 'Order oversight'], card: 'bg-gradient-to-br from-brand-500 to-brand-800 text-white' },
  { icon: Briefcase, title: 'Store Manager', desc: 'Run outlets day to day with the global menu, live orders and staff-friendly tools.', points: ['Global menu', 'Live orders', 'Outlet dashboard'], card: 'bg-gradient-to-br from-brand2-300 to-brand2-500 !text-slate-900' },
  { icon: Store, title: 'Seller', desc: 'Register a restaurant, manage menus and watch earnings grow from your own dashboard.', points: ['Restaurant profile', 'Menu & availability', 'Earnings'], card: 'border border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-white' },
];

export function Roles() {
  return (
    <section id="roles" className="relative scroll-mt-24 overflow-hidden bg-brand-50 px-4 py-14 dark:bg-brand-950/30 md:py-28">
      <div className="relative mx-auto max-w-7xl">
        <Heading eyebrow="Built for every role" title="The right tools for the right person" subtitle="Four dedicated dashboards with role-based access, so everyone sees exactly what they need." />
        <div className={`${SNAP} md:grid-cols-2 lg:grid-cols-4`}>
          {ROLES.map((r, i) => (
            <Reveal key={r.title} delay={i * 90} className={ITEM}>
              <div className={`group flex h-full flex-col rounded-2xl p-5 shadow-lg transition hover:-translate-y-1 hover:shadow-2xl md:rounded-3xl md:p-7 ${r.card}`}>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/10 md:h-12 md:w-12 dark:bg-white/10"><r.icon size={22} /></span>
                <h3 className="mt-4 text-xl font-black md:mt-6 md:text-2xl">{r.title}</h3>
                <p className="mt-2 text-sm opacity-80">{r.desc}</p>
                <ul className="mt-5 space-y-2 text-sm font-semibold">
                  {r.points.map((p) => <li key={p} className="flex items-center gap-2"><CheckCircle2 size={16} className="shrink-0 opacity-80" />{p}</li>)}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Onboarding steps ---------- */
const STEPS = [
  { icon: FileText, title: 'Register', desc: 'Sign in with your phone and add your restaurant details and documents.' },
  { icon: ShieldCheck, title: 'Get verified', desc: 'Our team reviews your application, usually within 24 hours.' },
  { icon: UtensilsCrossed, title: 'Build your menu', desc: 'Add dishes, variants, prices and photos, or pick from the global menu.' },
  { icon: Rocket, title: 'Go live', desc: 'Start receiving orders and bookings from thousands of customers.' },
];

export function Onboarding() {
  return (
    <section id="how" className="relative scroll-mt-24 overflow-hidden bg-brand-900 px-4 py-14 dark:bg-brand-950 md:py-28">
      <div className="bg-grid absolute inset-0 opacity-40" />
      <div className="absolute -start-24 top-0 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl" />
      <div className="absolute -end-24 bottom-0 h-96 w-96 rounded-full bg-brand2-400/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <Heading light eyebrow="Onboarding" title="From signup to first order in four steps" />
        <div className="relative grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-8">
          <div className="absolute inset-x-[12.5%] top-8 hidden border-t-2 border-dashed border-brand-400/60 md:block" />
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 110} className="relative text-center">
              <div className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-lg ring-8 ring-brand-900 dark:ring-brand-950 md:h-16 md:w-16">
                <s.icon size={22} />
                <span className="absolute -end-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-brand2-400 text-xs font-black text-slate-900 shadow">{i + 1}</span>
              </div>
              <h3 className="mt-4 text-sm font-bold text-white md:mt-6 md:text-lg">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-brand-100/80 md:mt-2 md:text-sm">{s.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Ecosystem ---------- */
const PLATFORMS: { title: string; desc: string; icon: LucideIcon; tag: string; links: { label: string; url: string }[]; tone: string }[] = [
  { title: 'Customer App & Web', desc: 'Order food, book tables and track riders on a fast, themeable storefront.', icon: Smartphone, tag: 'Customer', links: [{ label: 'App Store', url: '#' }, { label: 'Play Store', url: '#' }], tone: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' },
  { title: 'Admin Dashboard', desc: 'A command center for orders, menus, coupons, regions and analytics.', icon: LayoutDashboard, tag: 'Management', links: [{ label: 'Sign in', url: '/login' }], tone: 'bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300' },
  { title: 'Delivery App', desc: 'Riders get job offers, navigation and earnings in a dedicated mobile app.', icon: Bike, tag: 'Riders', links: [{ label: 'Learn more', url: '#' }], tone: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' },
  { title: 'Staff App', desc: 'Kitchen and floor staff handle live orders and table service on the go.', icon: UtensilsCrossed, tag: 'In-store', links: [{ label: 'Learn more', url: '#' }], tone: 'bg-brand2-100 text-brand2-700 dark:bg-brand2-500/15 dark:text-brand2-300' },
];

export const EcosystemSection = () => (
  <>
    <Features />
    <Roles />
    <Onboarding />

    <section id="ecosystem" className="scroll-mt-24 bg-white px-4 py-14 dark:bg-slate-950 md:py-28">
      <div className="mx-auto max-w-7xl">
        <Heading eyebrow="Our ecosystem" title="Four apps, one connected platform" subtitle="Customers, riders, staff and owners all stay in sync in real time." />
        <div className={`${SNAP} md:grid-cols-2 lg:grid-cols-4`}>
          {PLATFORMS.map((p, i) => (
            <Reveal key={p.title} delay={i * 90} className={ITEM}>
              <div className="group h-full rounded-2xl border border-slate-100 bg-slate-50 p-5 transition duration-500 hover:border-brand-400/50 hover:bg-white hover:shadow-xl hover:shadow-brand-500/5 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900 md:rounded-3xl md:p-7">
                <div className="mb-5 flex items-start justify-between">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:scale-110 ${p.tone}`}><p.icon size={22} /></span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{p.tag}</span>
                </div>
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white md:text-xl">{p.title}</h3>
                <p className="mb-5 mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{p.desc}</p>
                <div className="flex flex-wrap gap-4">
                  {p.links.map((l) => (
                    <Link key={l.label} href={l.url} className="inline-flex items-center text-xs font-bold text-brand-600 transition hover:text-brand-700">
                      {l.label}<ArrowUpRight className="ms-1 h-3 w-3" />
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    <section id="faq" className="scroll-mt-24 bg-brand-50 px-4 py-14 dark:bg-brand-950/30 md:py-28">
      <div className="mx-auto max-w-3xl">
        <Heading eyebrow="FAQ" title="Questions, answered" />
        <Faq items={[
          { q: 'How do I register my restaurant?', a: 'Click Register, sign in with your phone number and submit your restaurant details. Our team reviews applications, usually within 24 hours.' },
          { q: 'Are there setup fees?', a: 'No. There are no setup fees, and you can start receiving orders as soon as you are verified.' },
          { q: 'Can I manage more than one outlet?', a: 'Yes. Store managers can run multiple outlets from one dashboard and share a global menu across them.' },
          { q: 'What kinds of orders can I accept?', a: 'Delivery, take-away and dine-in table bookings, all managed from the same dashboard.' },
          { q: 'Who can see my data?', a: 'Access is role-based. Sellers, store managers, admins and super admins each see only what their role allows, and every change is recorded in an audit log.' },
        ]} />
      </div>
    </section>

    <section className="bg-brand-50 px-4 pb-14 dark:bg-brand-950/30 md:pb-24">
      <Reveal className="mx-auto max-w-7xl">
        <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 px-5 py-12 text-center text-white shadow-2xl shadow-brand-900/30 md:flex-row md:rounded-[2.5rem] md:px-14 md:py-16 md:text-start">
          <div className="bg-grid absolute inset-0 opacity-40" />
          <div className="absolute -bottom-24 -end-16 h-72 w-72 rounded-full bg-brand2-300/30 blur-3xl" />
          <div className="relative">
            <h2 className="text-3xl font-black tracking-tight md:text-5xl">Ready to grow your business?</h2>
            <p className="mt-3 max-w-md text-base text-white/80 md:text-lg">Join hundreds of restaurants and reach thousands of hungry customers today.</p>
          </div>
          <Link href="/login" className="relative inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-black text-brand-800 shadow-xl transition hover:scale-105 active:scale-95">
            Get started now <ArrowUpRight size={18} />
          </Link>
        </div>
      </Reveal>
    </section>
  </>
);
