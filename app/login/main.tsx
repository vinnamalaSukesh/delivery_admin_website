"use client";

import dynamic from "next/dynamic";
import LoginForm from "./form";
import { useAuthStore } from "@/store/auth";
import LeftComponent from "./leftComponent";
import { Loader2 } from "lucide-react";

const RoleSelect = dynamic(() => import("./roleSelect"), {
  loading: () => (
    <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-500" size={48} />
    </div>
  ),
});

export default function Main() {
  const { user } = useAuthStore();

  if (user) {
    return <RoleSelect user={user} />;
  }

  return (
    <>
      <LeftComponent />
      <div className="w-full md:w-1/2 flex-1 flex flex-col items-center justify-center px-6 pb-6 md:px-12 md:pb-12 order-1 md:order-2 bg-brand-50/30 dark:bg-gray-900 transition-colors duration-500">
        <div className="max-w-md w-full">
          <LoginForm/>
        </div>
      </div>
    </>
  );
}