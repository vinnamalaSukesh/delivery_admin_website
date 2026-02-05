import React from 'react';
import { faBookOpen, faChartLine, faClock, faHistory, faHome, faLayerGroup, faStar, faStore, faTags, faToggleOn, faUserCog, faUsers, faUtensils, faWallet } from '@fortawesome/free-solid-svg-icons';
import { Sidebar } from '@/components/sideBar';
import Header from '@/components/admin/header';

const sellerSidebarGroups = [
  {
    title: "Business Overview",
    items: [
      { name: 'Restaurants', href: '/seller/restaurants', icon: faStore },
      { name: "Dashboard", href: "/seller/dashboard", icon: faHome },
      { name: "Analytics", href: "/seller/analytics", icon: faChartLine },
    ]
  },
  {
    title: "Order Management",
    items: [
      { name: "Live Orders", href: "/seller/orders/live", icon: faUtensils },
      { name: "Order History", href: "/seller/orders/history", icon: faHistory },
    ]
  },
  {
    title: "Menu & Catalog",
    items: [
      { name: "My Menu", href: "/seller/menu", icon: faBookOpen },
      { name: "Add-ons & Modifiers", href: "/seller/menu/modifiers", icon: faLayerGroup },
      { name: "Item Availability", href: "/seller/menu/availability", icon: faToggleOn },
    ]
  },
  {
    title: "Growth & Finance",
    items: [
      { name: "Promotions", href: "/seller/promotions", icon: faTags },
      { name: "Earnings & Payouts", href: "/seller/finance", icon: faWallet },
      { name: "Customer Reviews", href: "/seller/reviews", icon: faStar },
    ]
  },
  {
    title: "Store Configuration",
    items: [
      { name: "Restaurant Info", href: "/seller/settings/info", icon: faStore },
      { name: "Operating Hours", href: "/seller/settings/schedule", icon: faClock },
      { name: "Staff Access", href: "/seller/settings/staff", icon: faUsers },
      { name: "Account Settings", href: "/seller/settings/profile", icon: faUserCog },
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