import { LandingPageHeader } from "@/components/header";
import Main from "./main";

export default function LoginPage() {

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white dark:bg-gray-900">
      <LandingPageHeader />
      <Main />
    </div>
  );
}