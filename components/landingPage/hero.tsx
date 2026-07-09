import { LandingPageHeader } from '../header';
import { BarChart3, Zap  } from 'lucide-react';
import RegisterButton from './registerButton';
import LiveTracker from '@/lib/liveTracker';
import BackendWakeupBanner from '../backend-wakeup-banner';

export const AdminHero = () => {
  return (
    <div className="relative w-full bg-slate-50 dark:bg-slate-950 overflow-hidden pt-12 md:pt-20 pb-20 md:pb-32 transition-colors duration-500">
      <LandingPageHeader />
      <BackendWakeupBanner />
      <div className="w-[90%] lg:w-[85%] mb-5 mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        <div className="relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-600 dark:bg-brand-500 border border-brand-100 dark:border-brand-500 text-brand-700 dark:text-brand-400 text-xs font-bold uppercase tracking-widest mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            <span>Partner Network is Live</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white leading-tight mb-6">
            Scale your business <br />
            <span className="text-brand-600 dark:text-brand-500 underline decoration-brand-500 underline-offset-8">
              with Us.
            </span>
          </h1>
          
          <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl mb-10 max-w-lg leading-relaxed">
            Register your restaurant and engage with a wide range of customers through our unified Food Orders, Take Away, Table Booking.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <RegisterButton/>
            <button className="px-8 py-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold rounded-2xl transition-all border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700">
              Partnership Models
            </button>
          </div>

          {/* Stats Divider */}
          <div className="mt-12 pt-12 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-6">
            <div>
              <p className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">0%</p>
              <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-wider font-bold">Setup Fees</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">24h</p>
              <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-wider font-bold">Onboarding</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">1M+</p>
              <p className="text-[10px] md:text-xs text-slate-500 uppercase tracking-wider font-bold">Active Users</p>
            </div>
          </div>
        </div>

        <div className="relative lg:ml-10">
          <div className="relative z-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-3 md:p-5 shadow-2xl">
             
             <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-400/40"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400/40"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400/40"></div>
                </div>
                <div className="px-4 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-[10px] text-slate-400 font-medium">
                  sattvic.com/admin/dashboard
                </div>
             </div>

             <div className="bg-slate-50 dark:bg-slate-800 rounded-[1.5rem] aspect-video w-full flex items-center justify-center overflow-hidden border border-slate-100 dark:border-slate-700 relative group">
               <img 
                src="/dashboard.jpg" 
                alt="Admin Dashboard Preview" 
                className="w-full h-full object-cover opacity-60 dark:opacity-40 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
               />
               
               <div className="absolute inset-0 flex items-center justify-center group-hover:opacity-0 transition-opacity duration-500">
                  <div className="p-5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-full shadow-xl">
                    <BarChart3 className="w-10 h-10 text-brand-600" />
                  </div>
               </div>
             </div>
          </div>
          
          <div className="absolute -bottom-4 -left-4 md:-bottom-6 md:-left-6 bg-brand-600 p-4 md:p-5 rounded-2xl shadow-2xl z-20 flex items-center space-x-3 animate-float">
            <div className="bg-white/20 p-2 rounded-lg">
                <Zap className="text-white fill-white w-5 h-5" />
            </div>
            <div className="flex flex-col">
                <span className="text-white font-black text-sm">Instant Sync</span>
                <span className="text-brand-100 text-[10px] font-bold uppercase tracking-widest">Real-time Payouts</span>
            </div>
          </div>
        </div>

      </div>
      {/* <LiveTracker/> */}
    </div>
  );
};