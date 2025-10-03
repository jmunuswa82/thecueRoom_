
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Settings,
  LayoutGrid,
  Newspaper,
  MicVocal,
  Sparkles,
  MessageSquare,
  Music,
  ChevronsLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Logo from '@/components/logo';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Button } from '@/components/ui/button';

const mainNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/ai/cover-art', label: 'AI Cover Art', icon: MicVocal },
  { href: '/meme-generator', label: 'AI Meme', icon: Sparkles },
  { href: '/ai/epk', label: 'AI EPK Generator', icon: Newspaper },
];

const discoverNav = [
  { href: '/news', label: 'News', icon: Newspaper },
  { href: '/community', label: 'Community Forum', icon: MessageSquare },
  { href: '/music', label: 'Weekly Curated Music', icon: Music },
];

const settingsNav = [{ href: '/settings', label: 'Settings', icon: Settings }];

interface SidebarProps {
  isCollapsed: boolean;
  toggleSidebar: () => void;
}

export default function Sidebar({ isCollapsed, toggleSidebar }: SidebarProps) {
  const pathname = usePathname();

  const renderNav = (items: { href: string; label: string; icon: any }[]) =>
    items.map((item) =>
      isCollapsed ? (
        <TooltipProvider key={item.label} delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center justify-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                  pathname === item.href && 'bg-primary/10 text-primary'
                )}
              >
                <item.icon className="h-5 w-5" />
                <span className="sr-only">{item.label}</span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ) : (
        <Link
          key={item.label}
          href={item.href}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            pathname === item.href && 'bg-primary/10 text-primary'
          )}
        >
          <item.icon className="h-4 w-4" />
          {item.label}
        </Link>
      )
    );

  return (
    <div
      className={cn(
        'hidden md:flex md:flex-col fixed top-0 left-0 h-full transition-all duration-300 ease-in-out bg-transparent',
        isCollapsed ? 'w-[80px]' : 'w-[256px]'
      )}
    >
      <div className="flex h-16 items-center px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold"
          aria-label="Back to home"
        >
          <Logo className="h-8 w-8" />
          {!isCollapsed && <span>thecueRoom</span>}
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-4 cursor-pointer" onClick={toggleSidebar}>
        <nav className="grid items-start gap-1 text-sm font-medium" onClick={(e) => e.stopPropagation()}>
          {!isCollapsed && <h3 className="px-3 pb-2 text-xs font-semibold uppercase text-muted-foreground/80">Main</h3>}
          {renderNav(mainNav)}
          {!isCollapsed && <h3 className="px-3 pt-4 pb-2 text-xs font-semibold uppercase text-muted-foreground/80">Discover</h3>}
          {renderNav(discoverNav)}
          {!isCollapsed && <h3 className="px-3 pt-4 pb-2 text-xs font-semibold uppercase text-muted-foreground/80">Settings</h3>}
          {renderNav(settingsNav)}
        </nav>
      </div>
      <div className="mt-auto p-4">
        <Button variant="ghost" size="icon" className="w-full justify-center" onClick={toggleSidebar}>
            <ChevronsLeft className={cn("h-5 w-5 transition-transform", isCollapsed && "rotate-180")} />
            <span className="sr-only">Toggle sidebar</span>
        </Button>
      </div>
    </div>
  );
}
