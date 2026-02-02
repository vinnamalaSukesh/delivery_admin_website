"use client";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faStore, faUser } from "@fortawesome/free-solid-svg-icons";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { User } from '../../types/auth'

export default function RoleSelect({ user }: { user: User }) {
  const router = useRouter();
  
  const roleConfig: Record<string, { icon: IconDefinition, title: string, desc: string, color: string }> = {
    admin: { 
      icon: faUser, 
      title: "Administrator", 
      desc: "Platform settings, user management, and global analytics.", 
      color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" 
    },
    seller: { 
      icon: faStore, 
      title: "Store Partner", 
      desc: "Manage your restaurant menu, orders, and inventory.", 
      color: "bg-brand-100 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400" 
    },
    waiter: { 
      icon: faUser, 
      title: "Service Staff", 
      desc: "Table management, POS, and live order tracking.", 
      color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" 
    }
  };

  const defaultRole = { 
    icon: faUser, 
    title: "Account Access", 
    desc: "Access your dashboard.", 
    color: "bg-slate-100 text-slate-700" 
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 relative overflow-hidden animate-in fade-in zoom-in duration-300">
      <div className="absolute inset-0 opacity-[0.4] dark:opacity-[0.1]"
        style={{ backgroundImage: `radial-gradient(#0f766e 1px, transparent 1px)`, backgroundSize: '32px 32px' }}
      ></div>

      <div className="relative z-10 w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 shadow-xl shadow-slate-200 dark:shadow-slate-900/50 mb-4 border border-slate-100 dark:border-slate-800">
            <img src="/logo.png" alt="Logo" className="w-10 h-10 object-contain" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Partner'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
            Select an account to access the dashboard.
          </p>
        </div>

        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-200/50 dark:shadow-black/50 border border-white/50 dark:border-slate-800 p-6 sm:p-8">
          
          <div className="space-y-3">
            {user?.roles
              .filter((role: string) => role !== 'customer')
              .map((role: string) => {
                const config = roleConfig[role] || defaultRole;
                const Icon = config.icon;

                return (
                  <button
                    key={role}
                    onClick={() => {localStorage.setItem('userRole', role); router.push(`/${role}/dashboard`)}}
                    className="group w-full flex items-center gap-4 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-brand-500 dark:hover:border-brand-500 hover:shadow-lg hover:shadow-brand-900/5 transition-all duration-200 text-left"
                  >
                    <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${config.color} transition-colors`}>
                      <FontAwesomeIcon icon={Icon} className="text-2xl" />
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                        {config.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {config.desc}
                      </p>
                    </div>

                    <div className="text-slate-300 dark:text-slate-700 group-hover:text-brand-600 dark:group-hover:text-brand-400 group-hover:translate-x-1 transition-all">
                      <FontAwesomeIcon icon={faArrowRight} />
                    </div>
                  </button>
                );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-center">
            <button 
              onClick={() => {
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, { method: "GET" });
                useAuthStore.getState().clearUser();
                router.push('/login');
                window.location.reload(); 
              }}
              className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
            >
              <FontAwesomeIcon icon={faArrowRight} />
              <span>Not you? Log out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}