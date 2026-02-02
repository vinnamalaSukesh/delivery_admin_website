import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhone, faUser } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";

function LeftComponent() {
  return (
    <div className="w-full md:w-1/2 flex-1 flex flex-col justify-center items-center bg-brand-700 dark:bg-slate-950 mt-12 px-8 pb-8 md:px-16 md:pb-16 text-white order-2 md:order-1 transition-colors duration-500">
        <div className="max-w-md w-full">
         
          <div className="mb-12 text-center md:text-left">
            <h2 className="text-4xl font-extrabold mb-3 tracking-tight text-white dark:text-brand-400 font-serif italic">
              Sattvic Foods
            </h2>
            <p className="text-brand-50 dark:text-slate-400 text-lg opacity-90 leading-relaxed">
              Pure food for a pure soul. Join our community of healthy living and mindful eating.
            </p>
          </div>

          <div className="bg-white/10 dark:bg-brand-900/20 backdrop-blur-xl rounded-2xl p-6 mb-8 border border-white/20 dark:border-brand-500/20 shadow-xl">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="bg-white dark:bg-brand-500 text-brand-700 dark:text-slate-950 rounded-full px-2 py-0.5 text-[10px] font-bold">
                NEW
              </span>
              Experience Sattvic on Mobile
            </h3>
            
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="bg-white dark:bg-slate-200 p-2 rounded-xl shadow-lg shrink-0 transition-colors">
                <div className="w-24 h-24 bg-slate-100 dark:bg-slate-300 rounded-lg flex items-center justify-center text-slate-500 text-[10px] text-center p-2 font-mono border border-slate-200">
                  [ QR CODE ]
                </div>
              </div>

              <div className="space-y-3 flex-1">
                <p className="text-sm text-brand-50 dark:text-slate-300 opacity-80">
                  Scan to download the admin app. Track orders and get nutrition tips.
                </p>
                <div className="flex gap-3">
                  <button className="flex-1 bg-slate-900 dark:bg-brand-600 text-white px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-lg">
                    <span className="text-lg"></span> App Store
                  </button>
                  <button className="flex-1 bg-slate-900 dark:bg-brand-600 text-white px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-lg">
                    <span className="text-sm text-brand-300">▶</span> Play Store
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 dark:border-brand-500/20 pt-8">
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand-200 dark:text-brand-500 mb-6 opacity-80 text-center md:text-left">
              Management Portal
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link 
                href="/admin" 
                className="group flex items-center gap-4 p-4 rounded-2xl bg-white/5 dark:bg-slate-900/40 hover:bg-white/10 dark:hover:bg-brand-900/40 transition-all border border-transparent hover:border-white/20 dark:hover:border-brand-500/30 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-500/20 dark:bg-brand-500/10 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                  <FontAwesomeIcon icon={faUser} className="text-xl text-white dark:text-brand-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">User Web</p>
                  <p className="text-[10px] text-brand-100 dark:text-slate-400 font-medium">Desktop Portal</p>
                </div>
              </Link>

              <div className="group flex items-center gap-4 p-4 rounded-2xl bg-white/5 dark:bg-slate-900/40 hover:bg-white/10 dark:hover:bg-brand-900/40 transition-all border border-transparent hover:border-white/20 dark:hover:border-brand-500/30 shadow-sm">
                <div className="w-12 h-12 rounded-xl bg-brand-500/20 dark:bg-brand-500/10 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                  <FontAwesomeIcon icon={faPhone} className="text-xl text-white dark:text-brand-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">User Apps</p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-[9px] font-bold bg-brand-500/30 dark:bg-brand-500/20 px-2 py-0.5 rounded uppercase tracking-tighter">iOS</span>
                    <span className="text-[9px] font-bold bg-brand-500/30 dark:bg-brand-500/20 px-2 py-0.5 rounded uppercase tracking-tighter">APK</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  )
}

export default LeftComponent