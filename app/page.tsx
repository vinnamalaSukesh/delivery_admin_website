import dynamic from 'next/dynamic';
import { AdminHero } from '../components/landingPage/hero';
const EcosystemSection = dynamic(() => import('../components/landingPage/ecoSystem').then((mod) => mod.EcosystemSection));

export default function LandingPage() {
  return (
    <main className="w-full min-h-screen dark:bg-slate-900">
      <AdminHero />
      <EcosystemSection />
    </main>
  );
}