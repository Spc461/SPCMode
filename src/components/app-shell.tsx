"use client";

import BottomNav from './bottom-nav';
import PageHeader from './page-header';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-background">
      <PageHeader />
      <main className="flex-1 pb-24">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
