import React from 'react';
import { faBookOpen, faChartLine, faClock, faHistory, faHome, faLayerGroup, faStar, faStore, faTags, faToggleOn, faUserCog, faUsers, faUtensils, faWallet } from '@fortawesome/free-solid-svg-icons';
import { Sidebar } from '@/components/sideBar';
import Header from '@/components/admin/header';

const sellerSidebarGroups = [
  {
    title: "Business Overview",
    items: [
      { name: 'Restaurants', href: '/store_manager/restaurants', icon: faStore },
      { name: "Global Menu", href: "/store_manager/global-menu", icon: faLayerGroup },
      { name: "Dashboard", href: "/store_manager/dashboard", icon: faHome },
      { name: "Analytics", href: "/store_manager/analytics", icon: faChartLine },
    ]
  },
  {
    title: "Order Management",
    items: [
      { name: "Live Orders", href: "/store_manager/orders/live", icon: faUtensils },
      { name: "Order History", href: "/store_manager/orders/history", icon: faHistory },
    ]
  },
  {
    title: "Growth & Finance",
    items: [
      { name: "Promotions", href: "/store_manager/promotions", icon: faTags },
      { name: "Earnings & Payouts", href: "/store_manager/finance", icon: faWallet },
      { name: "Customer Reviews", href: "/store_manager/reviews", icon: faStar },
    ]
  },
  {
    title: "Store Configuration",
    items: [
      { name: "Restaurant Info", href: "/store_manager/settings/info", icon: faStore },
      { name: "Operating Hours", href: "/store_manager/settings/schedule", icon: faClock },
      { name: "Staff Access", href: "/store_manager/settings/staff", icon: faUsers },
      { name: "Account Settings", href: "/store_manager/settings/profile", icon: faUserCog },
    ]
  }
];

export default function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950">
      <Header />
      <div className="flex-1 flex items-start justify-start">
        <Sidebar sidebarGroups={sellerSidebarGroups} />
        <main className="flex-1 ml-15 overflow-y-auto p-4 md:p-8 bg-slate-50 dark:bg-slate-950">
          {children}
        </main>
      </div>
    </div>
  );
}