'use client';
import { useState, useEffect } from 'react';
import { PlusCircle, Search, Trash2, MessageSquare, Edit } from 'lucide-react';
import Link from 'next/link';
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

type ChatHistorySidebarProps = {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
};

export function ChatHistorySidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat
}: ChatHistorySidebarProps) {
  const [userName, setUserName] = useState('User');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const savedName = localStorage.getItem('userName');
    if (savedName) {
      setUserName(savedName);
    }
  }, []);

  const filteredChats = chats.filter(chat => 
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    chat.messages.some(msg => msg.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col w-72 border-r bg-background h-full">
      <div className="p-4 space-y-4">
         <Button onClick={onNewChat} className="w-full justify-start">
            <Edit className="mr-2 h-4 w-4" />
            New Chat
          </Button>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search chats..." 
            className="pl-10" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 pt-0 space-y-2">
            <h3 className="px-2 text-xs font-semibold text-muted-foreground uppercase">Chats</h3>
          {filteredChats.map((chat) => (
            <div key={chat.id} className="group relative">
                <button
                onClick={() => onSelectChat(chat.id)}
                className={cn(
                    'w-full text-left px-3 py-2 rounded-md text-sm truncate flex items-center gap-2',
                    activeChatId === chat.id
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-accent'
                )}
                >
                <MessageSquare className="h-4 w-4" />
                <span className="flex-1">{chat.title}</span>
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 opacity-0 group-hover:opacity-100">
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the chat "{chat.title}". This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDeleteChat(chat.id)} className="bg-destructive hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
            </div>
          ))}
        </div>
      </ScrollArea>
      <div className="border-t p-4">
        <Link href="/settings">
          <div className="flex items-center gap-3 hover:bg-accent p-2 rounded-md">
            <Avatar className="h-8 w-8">
              <AvatarFallback>{userName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm">{userName}</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
