import { AdminHero } from '../components/landingPage/hero';
import { EcosystemSection } from '../components/landingPage/ecoSystem';

export default function LandingPage() {
  return (
    <main className="w-full min-h-screen overflow-x-hidden bg-white dark:bg-slate-950">
      <AdminHero />
      <EcosystemSection />
    </main>
  );
}
