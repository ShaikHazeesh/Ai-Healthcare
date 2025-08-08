'use client';
import { ChatView } from '@/components/chat/chat-view';
import { ChatHistorySidebar } from '@/components/chat/chat-history-sidebar';
import { useState, useEffect } from 'react';
import type { Chat } from '@/lib/types';
import { LanguageSelector } from '@/components/settings/language-selector';
import { ThemeToggle } from '@/components/theme-toggle';

export default function ChatPage() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Load chats from localStorage on initial render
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
    localStorage.setItem('chatHistoryV2', JSON.stringify(updatedChats));
  };
  
  const handleDeleteChat = (chatId: string) => {
    const updatedChats = chats.filter(chat => chat.id !== chatId);
    setChats(updatedChats);
    localStorage.setItem('chatHistoryV2', JSON.stringify(updatedChats));
    if (activeChatId === chatId) {
        setActiveChatId(updatedChats.length > 0 ? updatedChats[0].id : null);
    }
  };

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  const handleSaveChat = (updatedChat: Chat) => {
    const updatedChats = chats.map(chat => chat.id === updatedChat.id ? updatedChat : chat);
    setChats(updatedChats);
    localStorage.setItem('chatHistoryV2', JSON.stringify(updatedChats));
  }

  return (
    <div className="flex h-screen w-full">
      <ChatHistorySidebar
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />
      <div className="flex-1 flex flex-col h-screen">
       <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
        <div className="relative ml-auto flex flex-1 items-center justify-end gap-4 md:grow-0">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 overflow-y-auto">
        {activeChat ? (
          <ChatView key={activeChat.id} chat={activeChat} onSave={handleSaveChat} />
        ) : (
           <div className="flex flex-col items-center justify-center h-full">
                <div className="text-center">
                    <h2 className="text-2xl font-bold">Start a new conversation</h2>
                    <p className="text-muted-foreground">Click the "New Chat" button to begin.</p>
                </div>
            </div>
        )}
      </main>
      </div>
    </div>
  );
}
