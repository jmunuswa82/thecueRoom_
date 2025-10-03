'use client';

import Sidebar from './Sidebar';
import Header from './Header';
import DashboardContent from './DashboardContent';
import { cn } from '@/lib/utils';
import type { User } from 'firebase/auth';

interface DashboardLayoutProps {
  user: User | null;
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export default function DashboardLayout({
  user,
  isSidebarCollapsed,
  toggleSidebar,
}: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        toggleSidebar={toggleSidebar}
      />
      <div
        className={cn(
          'flex flex-1 flex-col overflow-hidden transition-all duration-300 ease-in-out',
          isSidebarCollapsed ? 'md:ml-[80px]' : 'md:ml-[256px]'
        )}
      >
        <Header />
        <main className="flex-1 overflow-y-auto px-6 md:px-8 py-8">
          <DashboardContent displayName={user?.displayName} />
        </main>
      </div>
    </div>
  );
}
