import { LandingPageHeader } from '../header';
import { Zap, CheckCircle2, Bell, ArrowRight } from 'lucide-react';
import RegisterButton from './registerButton';
import BackendWakeupBanner from '../backend-wakeup-banner';
import DashboardMock from './dashboardMock';

export const AdminHero = () => {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-brand2-100 px-4 pb-16 pt-24 dark:from-brand-950 dark:via-slate-950 dark:to-brand-950 md:pb-28 md:pt-36">
      <LandingPageHeader />
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 start-1/3 h-[480px] w-[640px] rounded-full bg-brand-300/40 blur-3xl dark:bg-brand-700/20" />
        <div className="bg-grid absolute inset-0" />
      </div>
      <BackendWakeupBanner />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
        <div className="text-center lg:text-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-700 backdrop-blur dark:border-brand-800 dark:bg-slate-900/60 dark:text-brand-300 md:text-xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            Partner network is live
          </span>

          <h1 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight text-slate-900 dark:text-white sm:text-5xl md:mt-7 md:text-6xl xl:text-6xl">
            Run your restaurant
            <br />
            <span className="bg-gradient-to-r from-brand-500 via-brand-600 to-brand-800 bg-clip-text text-transparent dark:from-brand-300 dark:to-brand-500">
              from one dashboard.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400 md:mt-6 md:text-xl lg:mx-0">
            Accept delivery orders, take-away and table bookings. Manage menus, offers and payouts in real time, with tools built for owners, managers and admins.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start md:mt-9">
            <RegisterButton />
            <a href="#features" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-3.5 font-bold text-slate-900 transition hover:border-brand-300 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700 md:py-4">
              See what you get <ArrowRight size={16} />
            </a>
          </div>

          <dl className="mx-auto mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800 md:mt-12 md:pt-8 lg:mx-0">
            {[['0%', 'Setup fees'], ['24h', 'Onboarding'], ['1M+', 'Active users']].map(([v, l]) => (
              <div key={l}>
                <dt className="text-2xl font-black text-slate-900 dark:text-white md:text-3xl">{v}</dt>
                <dd className="text-[10px] font-bold uppercase tracking-wider text-slate-500 md:text-xs">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* dashboard preview */}
        <div className="relative mx-auto w-full max-w-2xl lg:max-w-none">
          <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-brand-400/40 to-brand2-300/40 blur-2xl" />
          <div className="relative rounded-3xl border border-white/60 bg-white/70 p-2 shadow-2xl shadow-brand-900/20 backdrop-blur dark:border-slate-700 dark:bg-slate-900/70 md:rounded-[2rem] md:p-3 lg:[transform:perspective(1600px)_rotateY(-6deg)_rotateX(2deg)] rtl:lg:[transform:perspective(1600px)_rotateY(6deg)_rotateX(2deg)]">
            <div className="mb-2 flex items-center gap-2 px-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-400/60" />
              <span className="mx-auto rounded-full bg-slate-100 px-4 py-0.5 text-[10px] font-medium text-slate-400 dark:bg-slate-800">yourbrand.com/seller/dashboard</span>
            </div>
            <DashboardMock />
          </div>

          <div className="animate-float absolute -bottom-5 start-2 z-20 flex items-center gap-3 rounded-2xl bg-brand-600 p-3 shadow-2xl md:-start-6 md:p-4">
            <span className="rounded-lg bg-white/20 p-2"><Zap className="h-5 w-5 fill-white text-white" /></span>
            <span className="flex flex-col">
              <span className="text-sm font-black text-white">Instant sync</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-100">Real-time payouts</span>
            </span>
          </div>
          <div className="animate-float absolute -top-4 end-2 z-20 hidden items-center gap-3 rounded-2xl bg-white p-3 shadow-2xl ring-1 ring-black/5 dark:bg-slate-900 dark:ring-white/10 sm:flex md:-end-4" style={{ animationDelay: '1s' }}>
            <span className="rounded-lg bg-brand2-100 p-2 text-brand2-700"><Bell className="h-5 w-5" /></span>
            <span className="flex flex-col">
              <span className="text-sm font-black text-slate-900 dark:text-white">New order #4822</span>
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600"><CheckCircle2 size={11} /> Auto-accepted</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
