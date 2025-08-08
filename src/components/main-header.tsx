'use client';

import {
  HeartPulse,
  PanelLeft,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { LanguageSelector } from '@/components/settings/language-selector';
import { ThemeToggle } from '@/components/theme-toggle';


export function MainHeader() {
  const pathname = usePathname();
  
  if (pathname === '/live') {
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
             <Link href="/dashboard" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">Dashboard</Link>
             <Link href="/live" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">Live</Link>
             <Link href="/comparison" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">Comparison</Link>
             <Link href="/uploads" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">Uploads</Link>
             <Link href="/scans" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">Scans</Link>
             <Link href="/chat" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">Chat</Link>
             <Link href="/settings" className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">Settings</Link>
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
