'use client';
import { ChatView } from '@/components/chat/chat-view';
import { useState, useEffect } from 'react';
import type { Chat } from '@/lib/types';


export default function ChatPage() {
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
    if (chats.length > 0) {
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
    const updatedChats = chats.filter(chat => chat.id !== chatId);
    setChats(updatedChats);

    if (activeChatId === chatId) {
        setActiveChatId(updatedChats.length > 0 ? updatedChats[0].id : null);
    }
  };

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  const handleSaveChat = (updatedChat: Chat) => {
    const updatedChats = chats.map(chat => chat.id === updatedChat.id ? updatedChat : chat);
    setChats(updatedChats);
  }

  // Effect to handle creating a new chat if none exist
  useEffect(() => {
    if (chats.length === 0) {
      handleNewChat();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chats.length]);

  return (
    <div className="h-full w-full">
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
    </div>
  );
}
