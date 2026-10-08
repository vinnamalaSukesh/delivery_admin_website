"use client";

import React, { useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell, faSearch, faTag } from '@fortawesome/free-solid-svg-icons';
import { faBiking, faChartLine, faMapMarkedAlt, faUserShield, faStore, faClipboardCheck, faUtensils, faLeaf, faMoneyBillWave, faCogs, faHistory } from '@fortawesome/free-solid-svg-icons';
import { Sidebar } from '@/components/sideBar';
import api from '@/components/request';
import { toast } from 'sonner';

const SERVICE_LABELS: Record<string, string> = {
  redis: 'Redis',
  qdrant: 'Qdrant vector DB',
  celery: 'Celery broker',
  email: 'Email',
  otp: 'OTP / SMS',
};

const sidebarGroups = [
  {
    title: "Overview",
    items: [
      { name: "Dashboard", href: "/super_admin/dashboard", icon: faChartLine },
    ]
  },
  {
    title: "Territory & Staff",
    items: [
      { name: "Regions Manager", href: "/super_admin/regions", icon: faMapMarkedAlt },
      { name: "Regional Admins", href: "/super_admin/admins", icon: faUserShield },
    ]
  },
  {
    title: "Partners",
    items: [
      { name: "All Restaurants", href: "/super_admin/restaurants", icon: faStore },
      { name: "Onboarding Requests", href: "/super_admin/onboarding", icon: faClipboardCheck },
      { name: "Delivery Partners", href: "/super_admin/delivery-partners", icon: faBiking },
    ]
  },
  {
    title: "Master Catalog",
    items: [
      { name: "Cuisines", href: "/super_admin/cuisines", icon: faUtensils },
    ]
  },
  {
    title: "Finance",
    items: [
      { name: "Payouts", href: "/super_admin/payouts", icon: faMoneyBillWave },
      { name: "Global Settings", href: "/super_admin/settings", icon: faCogs },
      { name: "Coupons" , href: "/super_admin/coupons", icon: faTag },
    ]
  },
  {
    title: "Compliance",
    items: [
      { name: "Audit Log", href: "/super_admin/audit-log", icon: faHistory },
    ]
  }
];

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const checkedRef = useRef(false);

  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;

    api
      .get('/system/test-connections')
      .then(({ data }) => {
        Object.entries(SERVICE_LABELS).forEach(([key, label]) => {
          const result = data?.[key];
          if (result && !result.connected) {
            toast.error(`${label} connection failed`, {
              description: `Check the ${label} configuration in Global Settings.${result.error ? ` (${result.error})` : ''}`,
            });
          }
        });
      })
      .catch(() => {
        // Silently ignore - user may not be authenticated yet, or the check endpoint itself is down.
      });
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="h-16 ml-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 shadow-sm z-10">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
          Platform Overview
        </h2>
        
        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-400 hover:text-brand-600 transition-colors">
            <FontAwesomeIcon icon={faSearch} />
          </button>
          <button className="p-2 text-slate-400 hover:text-brand-600 transition-colors relative">
            <FontAwesomeIcon icon={faBell} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-900"></span>
          </button>
          <div className="w-8 h-8 rounded-full bg-brand-100 border border-brand-200 flex items-center justify-center text-brand-700 font-bold text-xs">
            SA
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        <Sidebar sidebarGroups={sidebarGroups} />
        <main className="flex-1 ml-20 overflow-y-auto p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
}