'use client';
import { MainHeader } from '@/components/main-header';
import { MainSidebar } from '@/components/main-sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useState, useEffect } from 'react';
import type { Chat } from '@/lib/types';
import { cn } from '@/lib/utils';


export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    try {
      const savedChats = localStorage.getItem('chatHistoryV2');
      if (savedChats) {
        const parsedChats = JSON.parse(savedChats);
        setChats(parsedChats);
        if (parsedChats.length > 0 && !activeChatId) {
          setActiveChatId(parsedChats[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to parse chat history from localStorage', error);
      localStorage.removeItem('chatHistoryV2');
    }
  }, [activeChatId]);

  useEffect(() => {
    if(chats.length > 0) {
        localStorage.setItem('chatHistoryV2', JSON.stringify(chats));
    } else {
        localStorage.removeItem('chatHistoryV2');
    }
  }, [chats]);

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
  };

  const handleNewChat = () => {
    const newChat: Chat = {
      id: `chat_${Date.now()}`,
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    const updatedChats = [newChat, ...chats];
    setChats(updatedChats);
    setActiveChatId(newChat.id);
  };

  const handleDeleteChat = (chatId: string) => {
    const updatedChats = chats.filter((chat) => chat.id !== chatId);
    setChats(updatedChats);

    if (updatedChats.length === 0) {
        localStorage.removeItem('chatHistoryV2');
    }

    if (activeChatId === chatId) {
      setActiveChatId(updatedChats.length > 0 ? updatedChats[0].id : null);
    }
  };

  const handleSaveChat = (updatedChat: Chat) => {
    const updatedChats = chats.map(chat => chat.id === updatedChat.id ? updatedChat : chat);
    setChats(updatedChats);
  }
  
  const activeChat = chats.find(c => c.id === activeChatId);

  return (
    <TooltipProvider>
      <div className="flex min-h-screen w-full flex-row bg-muted/40">
        <MainSidebar
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            onNewChat={handleNewChat}
            onDeleteChat={handleDeleteChat}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <div className={cn("flex flex-1 flex-col transition-all duration-300", isSidebarCollapsed ? "sm:pl-16" : "sm:pl-72")}>
          <MainHeader />
           <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
