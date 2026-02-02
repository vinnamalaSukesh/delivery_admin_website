'use client';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { usePathname } from "next/navigation";
import { IconDefinition } from "@fortawesome/free-solid-svg-icons";

interface NavItemProps {
  href: string;
  icon: IconDefinition;
  name: string;
}

export default function NavItem({ href, icon, name }: NavItemProps) {
  const pathname = usePathname();
  // Check if current path starts with the link (keeps active for sub-routes)
  const isActive = pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={`
        group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
        ${
          isActive
            ? "bg-brand-600 text-white shadow-md shadow-brand-900/20"
            : "text-slate-400 hover:bg-slate-800 hover:text-brand-100"
        }
      `}
    >
      <FontAwesomeIcon
        icon={icon}
        className={`
          w-5 h-5 transition-colors
          ${isActive ? "text-white" : "text-slate-500 group-hover:text-brand-400"}
        `}
      />
      <span>{name}</span>
      
      {/* Active Indicator Dot */}
      {isActive && (
        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
      )}
    </Link>
  );
}