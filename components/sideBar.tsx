'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useAuthStore } from '@/store/auth';
import Link from 'next/link';

export function Sidebar({ sidebarGroups, role = "Admin" }: { 
  sidebarGroups: { title: string; items: { name: string; href: string; icon: IconDefinition; }[]; }[];
  role?: string;
}) {
  const router = useRouter();
  const { clearUser } = useAuthStore()

  const handleLogout = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/logout`, {
        method: "GET",
        credentials: "include",
      });
      if (response.ok) {
        clearUser();
        toast.success("Logged out successfully");
        router.push('/');
      }
    } catch (error) {
      console.error("Error logging out:", error);
      toast.error("Failed to logout");
    }
  };
  const path = usePathname()
  return (
    <div className="hidden md:block h-screen sticky top-0 left-0 z-50 flex-shrink-0 group w-15 hover:w-64 transition-all duration-300 ease-in-out border-r border-slate-800">
      <aside className="h-full w-full bg-slate-900 text-white flex flex-col overflow-x-hidden">
        
        {/* Logo Section */}
        <div className="h-16 flex items-center px-3 border-b border-slate-800 bg-slate-950 flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 flex-shrink-0 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-900/50">
              S
            </div>
            {/* Hidden text: appears only on group hover */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap">
              <h1 className="text-lg font-bold tracking-tight text-white leading-none">
                Sattvic
              </h1>
              <span className="text-[10px] font-medium text-brand-400 uppercase tracking-widest">
                {role}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-6 px-1 space-y-8 scrollbar-none">
          {sidebarGroups.map((group, idx) => (
            <div key={idx}>
              <h3 className="px-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-4 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {group.title}
              </h3>
              
              <ul className="space-y-2">
                {group.items.map((item) => {
                  const isActive = path === item.href || path.endsWith(item.href);

                  return (
                    <li key={item.href}>
                      <Link 
                        href={item.href}
                        className={`flex items-center gap-4 p-2.5 rounded-xl transition-all group/item ${
                          isActive 
                            ? "bg-brand-600/10 text-brand-400 border-r-4 border-brand-600 rounded-r-none" 
                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        <div className={`w-6 h-6 flex items-center justify-center flex-shrink-0 ${
                          isActive ? "text-brand-400" : "group-hover/item:text-white"
                        }`}>
                          <FontAwesomeIcon icon={item.icon} className="text-lg" />
                        </div>
                        <span className={`transition-opacity duration-300 whitespace-nowrap font-medium text-sm opacity-0 group-hover:opacity-100 ${
                          isActive ? "text-brand-400" : ""
                        }`}>
                          {item.name}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout Section */}
        <div className="px-1 border-t border-slate-800 bg-slate-950 flex-shrink-0">
          <button 
            className="flex items-center gap-4 w-full p-2.5 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-slate-400 transition-all duration-200 group/logout" 
            onClick={handleLogout}
          >
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center group-hover/logout:bg-red-500 group-hover/logout:text-white transition-colors flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap text-sm font-medium">
              Log out
            </span>
          </button>
        </div>
      </aside>
    </div>
  );
}