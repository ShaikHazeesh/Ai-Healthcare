import { MainHeader } from '@/components/main-header';
import { MainSidebar } from '@/components/main-sidebar';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/5">
      <MainSidebar />
      <div className="flex flex-col sm:pl-14">
        <MainHeader />
        <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          {children}
        </main>
      </div>
    </div>
  );
}
