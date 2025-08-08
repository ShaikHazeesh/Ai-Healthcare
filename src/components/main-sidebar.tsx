'use client';
import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  Trash2,
  PlusCircle,
  HeartPulse,
  LayoutDashboard,
  Radio,
  Scan,
  Settings,
  Upload,
  Users,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { Chat } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { EmergencyButton } from './emergency-button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

type MainSidebarProps = {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
};

const mainNavLinks = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/live', icon: Radio, label: 'Live' },
  { href: '/comparison', icon: Users, label: 'Comparison' },
  { href: '/uploads', icon: Upload, label: 'Uploads' },
  { href: '/scans', icon: Scan, label: 'Scans' },
];

export function MainSidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}: MainSidebarProps) {
  const [userName, setUserName] = useState('User');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();
  const router = useRouter();


  useEffect(() => {
    const savedName = localStorage.getItem('userName');
    if (savedName) {
      setUserName(savedName);
    }
  }, []);

  const filteredChats = chats.filter(
    (chat) =>
      chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.messages.some((msg) =>
        msg.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );
  
  const handleNewChatClick = () => {
    onNewChat();
    router.push('/chat');
  }
  
  const handleSelectChatClick = (id: string) => {
    onSelectChat(id);
    router.push('/chat');
  }


  return (
    <div className={cn("hidden md:flex flex-col h-screen border-r bg-background transition-all", isCollapsed ? 'w-16' : 'w-72')}>
      <div className="p-4 flex items-center justify-between">
         <Link href="/chat" className={cn("flex items-center gap-2 font-semibold text-lg", isCollapsed && 'hidden')}>
           <HeartPulse className="h-6 w-6 text-primary" />
           <span>HealthAI</span>
        </Link>
         <Link href="/chat" className={cn("flex items-center gap-2 font-semibold text-lg", !isCollapsed && 'hidden')}>
           <HeartPulse className="h-6 w-6 text-primary" />
        </Link>
        <Button variant="ghost" size="icon" onClick={() => setIsCollapsed(!isCollapsed)} className="hidden">
           {isCollapsed ? <ChevronRight /> : <ChevronDown /> }
        </Button>
      </div>

       <div className="p-4 space-y-4">
        <Button onClick={handleNewChatClick} className={cn("w-full justify-start", isCollapsed && 'justify-center')}>
          <PlusCircle className={cn("mr-2 h-4 w-4", isCollapsed && 'mr-0')} />
          <span className={cn(isCollapsed && 'hidden')}>New Chat</span>
        </Button>
      </div>
      
      <ScrollArea className="flex-1">
        <nav className="p-4 pt-0 space-y-2">
            {!isCollapsed && (
                 <div className="relative my-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search chats..."
                        className="pl-10"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            )}
           
            {mainNavLinks.map(link => (
                <Tooltip key={link.href}>
                    <TooltipTrigger asChild>
                        <Link href={link.href} className={cn('w-full text-left px-3 py-2 rounded-md text-sm truncate flex items-center gap-2', 
                            pathname.startsWith(link.href) ? 'bg-accent text-accent-foreground' : 'hover:bg-accent',
                            isCollapsed && 'justify-center'
                            )}>
                            <link.icon className={cn("h-4 w-4", isCollapsed && "h-5 w-5")} />
                            <span className={cn(isCollapsed && 'hidden')}>{link.label}</span>
                        </Link>
                    </TooltipTrigger>
                    {isCollapsed && <TooltipContent side="right">{link.label}</TooltipContent>}
                </Tooltip>
            ))}

             <Collapsible defaultOpen>
                <CollapsibleTrigger className={cn("w-full text-left px-3 py-2 rounded-md text-sm truncate flex items-center gap-2 font-semibold", isCollapsed && 'justify-center')}>
                    <MessageSquare className={cn("h-4 w-4", isCollapsed && "h-5 w-5")} />
                    <span className={cn("flex-1", isCollapsed && 'hidden')}>Chats</span>
                    {!isCollapsed && <ChevronDown className="h-4 w-4" />}
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-1 mt-1 data-[state=closed]:hidden">
                    {filteredChats.map((chat) => (
                    <div key={chat.id} className="group relative">
                        <button
                        onClick={() => handleSelectChatClick(chat.id)}
                        className={cn(
                            'w-full text-left pl-10 pr-3 py-2 rounded-md text-sm truncate flex items-center gap-2',
                             activeChatId === chat.id && pathname.startsWith('/chat')
                            ? 'bg-accent text-accent-foreground'
                            : 'hover:bg-accent',
                            isCollapsed && 'justify-center pl-3'
                        )}
                        >
                        <span className="flex-1">{chat.title}</span>
                        </button>
                        <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button
                            variant="ghost"
                            size="icon"
                            className={cn("absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100", isCollapsed && "hidden")}
                            >
                            <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete the chat "{chat.title}". This
                                action cannot be undone.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={() => onDeleteChat(chat.id)}
                                className="bg-destructive hover:bg-destructive/90"
                            >
                                Delete
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                        </AlertDialog>
                    </div>
                    ))}
                </CollapsibleContent>
            </Collapsible>
        </nav>
      </ScrollArea>
       <div className="border-t p-4 space-y-2">
         <div className={cn("space-y-2", isCollapsed && "flex flex-col items-center")}>
            <EmergencyButton />
            <Tooltip>
                <TooltipTrigger asChild>
                    <Link href="/settings" className={cn('w-full text-left px-3 py-2 rounded-md text-sm truncate flex items-center gap-2', 
                        pathname.startsWith('/settings') ? 'bg-accent text-accent-foreground' : 'hover:bg-accent',
                        isCollapsed && 'justify-center'
                    )}>
                        <Settings className={cn("h-4 w-4", isCollapsed && "h-5 w-5")} />
                        <span className={cn(isCollapsed && 'hidden')}>Settings</span>
                    </Link>
                </TooltipTrigger>
                {isCollapsed && <TooltipContent side="right">Settings</TooltipContent>}
            </Tooltip>
         </div>

        <Link href="/settings" className={cn(isCollapsed && 'hidden')}>
          <div className="flex items-center gap-3 hover:bg-accent p-2 rounded-md">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className={cn(isCollapsed && 'hidden')}>
              <p className="font-semibold text-sm">{userName}</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
