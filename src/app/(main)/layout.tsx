import { MainSidebar } from '@/components/main-sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider>
      <div className="flex min-h-screen w-full bg-muted/5">
        <MainSidebar />
        <div className="flex flex-col sm:pl-14 flex-1">
          {children}
        </div>
      </div>
    </TooltipProvider>
  );
}
