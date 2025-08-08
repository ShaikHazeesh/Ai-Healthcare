'use client';
import { MainHeader } from '@/components/main-header';
import { MainSidebar } from '@/components/main-sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { useState, useEffect } from 'react';
import type { Chat } from '@/lib/types';


export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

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
    // Persist chats to localStorage whenever they change.
    // Do not save empty chats array to allow for a clean initial state.
    if(chats.length > 0) {
        localStorage.setItem('chatHistoryV2', JSON.stringify(chats));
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

    // If all chats are deleted, remove the item from local storage
    if (updatedChats.length === 0) {
        localStorage.removeItem('chatHistoryV2');
    }

    if (activeChatId === chatId) {
      setActiveChatId(updatedChats.length > 0 ? updatedChats[0].id : null);
    }
  };

  return (
    <TooltipProvider>
      <div className="flex min-h-screen w-full flex-row bg-muted/40">
        <MainSidebar
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            onNewChat={handleNewChat}
            onDeleteChat={handleDeleteChat}
        />
        <div className="flex flex-1 flex-col sm:gap-4 sm:py-4 sm:pl-14">
          <MainHeader />
          <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
