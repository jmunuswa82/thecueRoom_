
import AnimatedHero from '@/app/components/AnimatedHero';
import Link from 'next/link';
import Logo from '@/components/logo';
import { getSpotlight } from "@/lib/spotlight/fetchSpotlight";
import HomeClient from './components/HomeClient';
import LandingPageClient from './components/LandingPageClient';

export default async function LandingPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const initialItems = await getSpotlight();

  return (
    <div className="flex min-h-screen flex-col text-white">
      <div className="grain-overlay"></div>
      
      <LandingPageClient searchParams={searchParams}>
        <main className="flex-grow">
          <div className="relative overflow-hidden">
            <div
              className="absolute inset-0 -z-10"
              aria-hidden="true"
            >
              <div className="hero-glow" />
            </div>
            <AnimatedHero />
          </div>
          <div className="px-4 md:px-6 max-w-6xl mx-auto">
            <HomeClient initialItems={initialItems} />
          </div>
        </main>
      </LandingPageClient>

      <footer className="border-t border-neutral-800 px-6 py-12 text-sm text-muted-foreground">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-4">
          <div>© TheCueRoom. Built for serious techno & house artists.</div>
          <div>
            <h4 className="mb-2 font-semibold text-foreground">Product</h4>
            <ul className="space-y-1">
              <li>
                <Link href="#" className="hover:text-secondary">
                  Overview
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-secondary">
                  Features
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-secondary">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-2 font-semibold text-foreground">Community</h4>
            <ul className="space-y-1">
              <li>
                <Link href="#" className="hover:text-secondary">
                  Feed
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-secondary">
                  Gig Radar
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-secondary">
                  Playlists
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-2 font-semibold text-foreground">Social</h4>
            <ul className="space-y-1">
              <li>
                <Link href="#" className="hover:text-secondary">
                  Instagram
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-secondary">
                  SoundCloud
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-secondary">
                  YouTube
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
