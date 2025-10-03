
'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Logo from '@/components/logo';
import { openAuthModal } from '@/components/auth-modal';
import { handleAuthAction } from '@/lib/auth-deeplinks';
import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPageClient({
  children,
  searchParams,
}: {
  children: React.ReactNode;
  searchParams: { [key: string]: string | string[] | undefined };
}) {

  useEffect(() => {
    handleAuthAction(searchParams);
  }, [searchParams]);

  return (
    <>
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-neutral-800 bg-background/95 px-4 md:px-6 py-2">
        <div className="group">
          <Link href="/" className="flex items-center gap-2 text-xl">
            <Logo className="h-8 w-8 md:h-10 md:w-10" />
            <span className="font-light hidden sm:inline">thecueRoom</span>
          </Link>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <Button variant="outline" onClick={() => openAuthModal()}>
            <Users className="size-4" />
            Login / Sign Up
          </Button>
        </div>
      </header>
      {children}
    </>
  );
}
