'use client';
import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  Trash2,
  HeartPulse,
  LayoutDashboard,
  Radio,
  Scan,
  Settings,
  Upload,
  Users,
  ChevronLeft,
  X,
  Edit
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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

type MainSidebarProps = {
  chats: Chat[];
  activeChatId: string | null;
  isCollapsed: boolean;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onToggleCollapse: () => void;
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
  isCollapsed,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  onToggleCollapse,
}: MainSidebarProps) {
  const [userName, setUserName] = useState('User');
  const [searchQuery, setSearchQuery] = useState('');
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
    <aside className={cn(
      "fixed inset-y-0 left-0 z-50 flex-col border-r bg-background transition-all duration-300 ease-in-out md:flex",
      isCollapsed ? 'w-16' : 'w-72'
    )}>
        <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex h-14 items-center justify-between border-b p-4">
                <Link href="/chat" className={cn("flex items-center gap-2 font-semibold", isCollapsed && "hidden")}>
                    <HeartPulse className="h-6 w-6 text-primary" />
                    <span>HealthAI</span>
                </Link>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleCollapse}>
                        <ChevronLeft className={cn("h-4 w-4 transition-transform", isCollapsed && "rotate-180")} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="right">{isCollapsed ? 'Expand' : 'Collapse'}</TooltipContent>
                </Tooltip>
            </div>

            <div className="flex-1 overflow-y-auto">
                <nav className="grid items-start p-4 text-sm font-medium">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" className={cn("justify-start gap-2", isCollapsed && "justify-center")} onClick={handleNewChatClick}>
                                <Edit className="h-4 w-4"/>
                                <span className={cn(isCollapsed && "hidden")}>New Chat</span>
                            </Button>
                        </TooltipTrigger>
                        {isCollapsed && <TooltipContent side="right">New Chat</TooltipContent>}
                    </Tooltip>
                    
                    {!isCollapsed && (
                         <div className="relative my-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search chats..."
                                className="pl-10 h-9"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    )}
                    
                    <Collapsible defaultOpen className="mt-2">
                        <CollapsibleTrigger className={cn("w-full text-left py-2 rounded-md text-sm font-semibold flex items-center gap-2", isCollapsed && "hidden")}>
                            Features
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-1 mt-1 data-[state=closed]:hidden">
                            {mainNavLinks.map(link => (
                                <Tooltip key={link.href}>
                                    <TooltipTrigger asChild>
                                        <Link href={link.href} className={cn('w-full text-left px-3 py-2 rounded-md text-sm truncate flex items-center gap-2', 
                                            pathname.startsWith(link.href) ? 'bg-accent text-accent-foreground' : 'hover:bg-accent',
                                            isCollapsed && 'justify-center'
                                            )}>
                                            <link.icon className="h-4 w-4" />
                                            <span className={cn(isCollapsed && 'hidden')}>{link.label}</span>
                                        </Link>
                                    </TooltipTrigger>
                                    {isCollapsed && <TooltipContent side="right">{link.label}</TooltipContent>}
                                </Tooltip>
                            ))}
                        </CollapsibleContent>
                    </Collapsible>
                    
                     <Collapsible defaultOpen>
                        <CollapsibleTrigger className={cn("w-full text-left py-2 rounded-md text-sm font-semibold flex items-center gap-2", isCollapsed && "hidden")}>
                            Chats
                        </CollapsibleTrigger>
                        <CollapsibleContent className="space-y-1 mt-1 data-[state=closed]:hidden">
                           <Tooltip>
                                <TooltipTrigger asChild>
                                    <Link href="/chat" className={cn('w-full text-left px-3 py-2 rounded-md text-sm truncate flex items-center gap-2', 
                                        pathname.startsWith('/chat') ? 'bg-accent text-accent-foreground' : 'hover:bg-accent',
                                        !isCollapsed && 'hidden'
                                        )}>
                                        <MessageSquare className="h-4 w-4" />
                                    </Link>
                                </TooltipTrigger>
                                {isCollapsed && <TooltipContent side="right">Chat</TooltipContent>}
                            </Tooltip>
                            
                            <div className={cn(isCollapsed && 'hidden')}>
                                {filteredChats.map((chat) => (
                                <div key={chat.id} className="group relative">
                                    <button
                                    onClick={() => handleSelectChatClick(chat.id)}
                                    className={cn(
                                        'w-full text-left pl-3 pr-8 py-2 rounded-md text-sm truncate flex items-center gap-2',
                                        activeChatId === chat.id && pathname.startsWith('/chat')
                                        ? 'bg-accent text-accent-foreground font-semibold'
                                        : 'hover:bg-accent/50'
                                    )}
                                    >
                                    <span className="flex-1">{chat.title}</span>
                                    </button>
                                    <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100"
                                        >
                                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This will permanently delete the chat "{chat.title}".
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
                            </div>
                        </CollapsibleContent>
                    </Collapsible>
                </nav>
            </div>
            <div className="mt-auto p-4 border-t">
                <Link href="/settings">
                    <div className="flex items-center gap-3 hover:bg-accent -m-2 p-2 rounded-md">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className={cn("space-y-0.5", isCollapsed && "hidden")}>
                            <p className="font-semibold text-sm">{userName}</p>
                            <p className="text-xs text-muted-foreground">Patient</p>
                        </div>
                    </div>
                </Link>
            </div>
        </div>
    </aside>
  );
}
