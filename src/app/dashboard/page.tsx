'use client';

import { useState } from 'react';
import DashboardLayout from './components/DashboardLayout';
import { useUser } from '@/firebase';

export default function DashboardPage() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user } = useUser();

  return (
    <DashboardLayout
      user={user}
      isSidebarCollapsed={isSidebarCollapsed}
      toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
    />
  );
}
