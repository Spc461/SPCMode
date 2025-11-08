"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BarChart2, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SpcModeLogo } from './icons';

const navItems = [
  { href: '/stats', icon: BarChart2, label: 'Stats' },
  { href: '/', icon: SpcModeLogo, label: 'Home' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-background/80 backdrop-blur-lg">
      <nav className="mx-auto flex h-20 max-w-md items-center justify-around">
        {navItems.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} legacyBehavior>
              <a
                className={cn(
                  "flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-2xl text-muted-foreground transition-colors duration-200",
                  isActive ? "text-primary" : "hover:text-foreground"
                )}
              >
                <div className={cn(
                  'flex items-center justify-center rounded-full p-3 transition-all duration-300',
                  isActive ? 'bg-primary/10 -translate-y-4 shadow-lg shadow-primary/20' : ''
                )}>
                  <Icon className={cn("h-6 w-6", item.label === 'Home' && "h-8 w-8")} />
                </div>
                <span className={cn(
                  'text-xs font-medium transition-opacity duration-300',
                  isActive ? 'opacity-0' : 'opacity-100'
                )}>
                  {item.label}
                </span>
              </a>
            </Link>
          );
        })}
      </nav>
    </footer>
  );
}
