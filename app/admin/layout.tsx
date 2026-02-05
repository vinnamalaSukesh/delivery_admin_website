import React from 'react';
import { faBiking, faChartPie, faClipboardList, faHeadset, faMapMarkerAlt, faPlusCircle, faReceipt, faStore, faUserCog } from '@fortawesome/free-solid-svg-icons';
import { Sidebar } from '@/components/sideBar';
import Header from '@/components/admin/header';

const adminSidebarGroups = [
  {
    title: "Regional Overview",
    items: [
      { name: "My Dashboard", href: "/admin/dashboard", icon: faChartPie }, 
    ]
  },
  {
    title: "Partner Management", 
    items: [
      { name: "Register Restaurant", href: "/admin/onboarding", icon: faPlusCircle },
      { name: "Manage Restaurants", href: "/admin/restaurants", icon: faStore },
      { name: "Menu Approvals", href: "/admin/menu-reviews", icon: faClipboardList }, 
    ]
  },
  {
    title: "Logistics",
    items: [
      { name: "Delivery Partners", href: "/admin/riders", icon: faBiking }, 
      { name: "Live Orders", href: "/admin/orders", icon: faReceipt }, 
    ]
  },
  {
    title: "Territory Info",
    items: [
      { name: "My Region Coverage", href: "/admin/coverage", icon: faMapMarkerAlt }, 
      { name: "Regional Support", href: "/admin/support", icon: faHeadset }, 
    ]
  },
  {
    title: "Account",
    items: [
      { name: "Profile Settings", href: "/admin/settings", icon: faUserCog },
    ]
  }
];

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar sidebarGroups={adminSidebarGroups} />
        <main className="flex-1 ml-15 overflow-y-auto p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
}