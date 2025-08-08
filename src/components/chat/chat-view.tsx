'use client';

import { Paperclip, SendHorizontal, Mic, MicOff, AlertTriangle, HeartPulse, Copy, Plus, AudioLines } from 'lucide-react';
import React, { useRef, useState, useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { processMedicalQuery, ProcessMedicalQueryOutput } from '@/ai/flows/process-medical-query';
import { Badge } from '../ui/badge';
import type { Chat, Message } from '@/lib/types';


type ChatViewProps = {
    chat: Chat;
    onSave: (chat: Chat) => void;
}

export function ChatView({ chat, onSave }: ChatViewProps) {
  const [messages, setMessages] = useState<Message[]>(chat.messages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUrgencyAlertOpen, setIsUrgencyAlertOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    setMessages(chat.messages);
  }, [chat]);

  useEffect(() => {
    if (messages.length > chat.messages.length) {
      let updatedChat = { ...chat, messages };
      
      // Update title for new chats
      if (chat.messages.length === 0 && messages.length > 1) {
          const firstUserMessage = messages.find(m => m.role === 'user')?.content;
          if (firstUserMessage) {
              const newTitle = firstUserMessage.substring(0, 30) + (firstUserMessage.length > 30 ? '...' : '');
              updatedChat.title = newTitle;
          }
      }
      onSave(updatedChat);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);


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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await processMedicalQuery({ query: input });
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.answer,
        analysis: result,
      };
      setMessages((prev) => [...prev, aiResponse]);
    } catch (error) {
       console.error('Medical query failed:', error);
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error while processing your request. Please try again.",
      };
      setMessages((prev) => [...prev, errorResponse]);
    } finally {
      setIsLoading(false);
    }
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

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
        title: 'Copied to Clipboard!',
        description: 'The AI response has been copied.',
    });
  }

  const renderAnalysis = (analysis: ProcessMedicalQueryOutput) => (
    <Card className="mt-4 bg-muted/50 border-primary/20">
      <CardHeader className="p-4">
        <div className="flex justify-between items-center">
          <CardTitle className="text-base font-semibold">AI Analysis</CardTitle>
          <div className="flex gap-2">
            <Badge variant="secondary">Confidence: {analysis.confidence}</Badge>
            <Badge variant="secondary">F1 Score: {analysis.f1_score}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-2">
         <div>
          <h4 className="font-semibold text-sm">Explanation</h4>
          <p className="text-sm text-muted-foreground">{analysis.explanation}</p>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <>
      <div className="flex flex-col h-full">
        <div className="flex-1 overflow-hidden">
            {messages.length === 0 && !isLoading ? (
               <div className="flex flex-col items-center justify-center h-full">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <HeartPulse className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold">How can I help you today?</h2>
                    <p className="text-muted-foreground">Ask me anything or start by uploading a document.</p>
                </div>
            ) : (
                <ScrollArea className="h-full" ref={scrollAreaRef}>
                    <div className="space-y-6 p-4 sm:p-6 max-w-4xl mx-auto">
                    {messages.map((message) => (
                        <div
                        key={message.id}
                        className={cn(
                            'flex items-start gap-4 group',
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
                            className={cn(
                            'max-w-2xl rounded-lg px-4 py-3 relative',
                            message.role === 'user' && 'bg-primary text-primary-foreground',
                            message.role === 'assistant' && 'bg-secondary',
                            message.role === 'system' &&
                                'bg-destructive/10 text-destructive-foreground border border-destructive/20 text-center text-sm'
                            )}
                        >
                            <p className="whitespace-pre-wrap">{message.content}</p>
                            {message.image && (
                            <img
                                src={message.image}
                                alt="upload-preview"
                                className="mt-2 max-h-48 w-auto rounded-lg"
                            />
                            )}
                            {message.analysis && renderAnalysis(message.analysis)}
                            {message.role === 'assistant' && (
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="absolute -top-2 -right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => handleCopyToClipboard(message.content)}
                                >
                                    <Copy className="h-4 w-4" />
                                </Button>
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
                        <div className="flex items-start gap-4 max-w-4xl mx-auto">
                        <Avatar className="h-8 w-8 border">
                            <AvatarFallback>AI</AvatarFallback>
                        </Avatar>
                        <div className="max-w-md rounded-lg px-4 py-3 bg-secondary w-full space-y-2">
                            <Skeleton className="h-4 w-1/4" />
                            <Skeleton className="h-4 w-full" />
                        </div>
                        </div>
                    )}
                    </div>
                </ScrollArea>
            )}
        </div>

        <div className="p-4 sm:p-6 border-t">
          <div className="max-w-4xl mx-auto">
             <form
              onSubmit={handleSendMessage}
              className="relative flex items-center w-full bg-secondary rounded-full"
            >
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-10 w-10 ml-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Plus className="h-5 w-5" />
              </Button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
              />
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                className="flex-1 resize-none bg-transparent border-0 shadow-none focus-visible:ring-0 min-h-0 py-3 text-base"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    handleSendMessage(e);
                  }
                }}
                disabled={isLoading || isRecording}
              />
              <div className="flex items-center mr-2 gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant={isRecording ? 'destructive' : 'ghost'}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isLoading}
                  className="h-10 w-10"
                >
                  <Mic className={cn("h-5 w-5", isRecording && "hidden")} />
                  <MicOff className={cn("h-5 w-5", !isRecording && "hidden")} />
                </Button>
                <Button
                  type="submit"
                  size="icon"
                  disabled={isLoading || isRecording || !input.trim()}
                  className="h-10 w-10"
                >
                  <AudioLines className="h-5 w-5" />
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <AlertDialog open={isUrgencyAlertOpen} onOpenChange={setIsUrgencyAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Emergency Detected?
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
