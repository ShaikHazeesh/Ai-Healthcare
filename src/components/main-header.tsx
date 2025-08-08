'use client';

import {
  HeartPulse,
  LayoutDashboard,
  MessageCircle,
  PanelLeft,
  Radio,
  Scan,
  Settings,
  Upload,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { LanguageSelector } from '@/components/settings/language-selector';
import { ThemeToggle } from '@/components/theme-toggle';


const navLinks = [
  { href: '/chat', icon: MessageCircle, label: 'Chat' },
  { href: '/live', icon: Radio, label: 'Live' },
  { href: '/comparison', icon: Users, label: 'Comparison' },
  { href: '/uploads', icon: Upload, label: 'Uploads' },
  { href: '/scans', icon: Scan, label: 'Scans' },
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function MainHeader() {
  const pathname = usePathname();
  
  // Do not render the header on the chat and live pages
  if (pathname === '/chat' || pathname === '/live') {
    return null;
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="icon" variant="outline" className="sm:hidden">
            <PanelLeft className="h-5 w-5" />
            <span className="sr-only">Toggle Menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="sm:max-w-xs">
          <nav className="grid gap-6 text-lg font-medium">
            <Link
              href="/chat"
              className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
            >
              <HeartPulse className="h-5 w-5 transition-all group-hover:scale-110" />
              <span className="sr-only">HealthAI Assistant</span>
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground',
                  pathname === link.href && 'text-foreground'
                )}
              >
                <link.icon className="h-5 w-5" />
                {link.label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
      <div className="relative ml-auto flex flex-1 items-center justify-end gap-4 md:grow-0">
          <LanguageSelector />
          <ThemeToggle />
      </div>
    </header>
  );
}
