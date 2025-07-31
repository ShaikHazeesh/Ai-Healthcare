'use client';

import { Paperclip, SendHorizontal, Mic, MicOff, AlertTriangle } from 'lucide-react';
import React, { useRef, useState, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '../ui/skeleton';
import { useVoiceRecorder } from '@/hooks/use-voice-recorder';
import { detectUrgency } from '@/ai/flows/detect-urgency';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  image?: string;
};

export function ChatView() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm your HealthAI Assistant. How can I help you today? You can ask me questions, upload a prescription, or use the microphone for voice input.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUrgencyAlertOpen, setIsUrgencyAlertOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const handleVoiceRecordingComplete = async (audioDataUri: string) => {
    setIsLoading(true);
    try {
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: 'user', content: '[Voice message]' }]);
      const { isUrgent } = await detectUrgency({ audioDataUri });
      if (isUrgent) {
        setIsUrgencyAlertOpen(true);
        setMessages((prev) => [...prev, { id: 'urgent-system', role: 'system', content: 'Urgency detected in voice.' }]);
      } else {
         setMessages((prev) => [...prev, { id: 'not-urgent-system', role: 'assistant', content: "I've received your voice message. I didn't detect any urgency, but please elaborate on how I can help." }]);
      }
    } catch (error) {
      console.error('Urgency detection failed:', error);
      toast({
        variant: 'destructive',
        title: 'Voice Analysis Failed',
        description: 'Could not process the voice message. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const { isRecording, startRecording, stopRecording } = useVoiceRecorder({
    onRecordingComplete: handleVoiceRecordingComplete,
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Recording Error',
        description: error.message || 'Could not start recording. Please check microphone permissions.',
      });
    }
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Mock AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `This is a mocked response to: "${input}". The AI functionalities for live chat are being integrated.`,
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1500);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const userMessage: Message = {
          id: Date.now().toString(),
          role: 'user',
          content: `Uploaded: ${file.name}`,
          image: e.target?.result as string,
        };
        setMessages((prev) => [...prev, userMessage]);
        // Mock response for file upload
        setIsLoading(true);
        setTimeout(() => {
            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `I've received the file "${file.name}". Please use the Uploads page for full analysis capabilities.`,
            };
            setMessages((prev) => [...prev, aiResponse]);
            setIsLoading(false);
        }, 1500);
      };
      reader.readAsDataURL(file);
    }
  };
  
  useEffect(() => {
    const scrollArea = scrollAreaRef.current;
    if (scrollArea) {
      const viewport = scrollArea.children[0] as HTMLDivElement;
      if(viewport){
        viewport.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
      }
    }
  }, [messages]);

  return (
    <>
    <div className="grid h-[calc(100vh-6rem)] w-full grid-rows-[1fr_auto]">
      <Card className="h-full flex flex-col">
        <CardHeader>
            <CardTitle className="font-headline">Chat</CardTitle>
            <CardDescription>Interact with your AI health assistant.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="space-y-6 p-6">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn('flex items-start gap-4', 
                    message.role === 'user' ? 'justify-end' : '',
                    message.role === 'system' ? 'justify-center' : ''
                  )}
                >
                  {message.role === 'assistant' && (
                    <Avatar className="h-8 w-8 border">
                      <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                  )}
                   <div
                    className={cn('max-w-md rounded-lg px-4 py-3',
                      message.role === 'user' && 'bg-primary text-primary-foreground',
                      message.role === 'assistant' && 'bg-muted',
                      message.role === 'system' && 'bg-destructive/10 text-destructive-foreground border border-destructive/20 text-center text-sm'
                    )}
                  >
                    {message.content}
                    {message.image && (
                      <img
                        src={message.image}
                        alt="upload-preview"
                        className="mt-2 max-h-48 w-auto rounded-lg"
                      />
                    )}
                  </div>
                  {message.role === 'user' && (
                    <Avatar className="h-8 w-8 border">
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
               {isLoading && (
                 <div className="flex items-start gap-4">
                    <Avatar className="h-8 w-8 border">
                        <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                    <div className="max-w-md rounded-lg px-4 py-3 bg-muted w-full space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
      <div className="mt-4">
        <form onSubmit={handleSendMessage} className="relative">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message or use the microphone..."
            className="min-h-[4rem] resize-none pr-32"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                handleSendMessage(e);
              }
            }}
            disabled={isLoading || isRecording}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1">
            <Button type="button" size="icon" variant="ghost" onClick={() => fileInputRef.current?.click()} disabled={isLoading || isRecording}>
              <Paperclip className="h-5 w-5" />
            </Button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
             <Button type="button" size="icon" variant={isRecording ? 'destructive' : 'ghost'} onClick={isRecording ? stopRecording : startRecording} disabled={isLoading}>
              {isRecording ? <MicOff className="h-5 w-5 animate-pulse" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button type="submit" size="icon" disabled={isLoading || isRecording || !input.trim()}>
              <SendHorizontal className="h-5 w-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
    <AlertDialog open={isUrgencyAlertOpen} onOpenChange={setIsUrgencyAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="text-destructive"/> Emergency Detected?
                </AlertDialogTitle>
                <AlertDialogDescription>
                    Our AI detected a high level of urgency in your voice. Are you in an emergency situation? If so, we can help you contact emergency services.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>I'm OK</AlertDialogCancel>
                <AlertDialogAction onClick={() => alert('Emergency services contacted! This is a demo.')}>
                    Yes, I Need Help
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
