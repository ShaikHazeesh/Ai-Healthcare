'use client';

import { Paperclip, SendHorizontal, Mic, MicOff, AlertTriangle, HeartPulse, Copy } from 'lucide-react';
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

type Message = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  image?: string;
  analysis?: ProcessMedicalQueryOutput;
};

export function ChatView() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUrgencyAlertOpen, setIsUrgencyAlertOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  // Load messages from localStorage on initial render
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem('chatHistory');
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      }
    } catch (error) {
        console.error("Failed to parse chat history from localStorage", error);
        localStorage.removeItem('chatHistory');
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (messages.length > 0) {
        localStorage.setItem('chatHistory', JSON.stringify(messages));
    }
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
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-sm">Model Breakdown</AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2">
                {analysis.model_breakdown.map(model => (
                  <li key={model.model} className="text-sm p-2 border-l-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">{model.model}</span>
                      <Badge variant="outline">Confidence: {model.confidence}</Badge>
                    </div>
                    <p className="text-muted-foreground mt-1">{model.partial_answer}</p>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );

  return (
    <>
      <div className="flex flex-col h-[calc(100vh-2rem)]">
        <div className="flex-1 overflow-hidden">
            {messages.length === 0 && !isLoading ? (
               <div className="flex flex-col items-center justify-center h-full">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                        <HeartPulse className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold">How can I help you today?</h2>
                    <p className="text-muted-foreground">Your conversation history will be saved here.</p>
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

        <div className="p-4 sm:p-6 bg-background/75">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSendMessage} className="relative">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                className="min-h-[4rem] resize-none pr-32 bg-secondary rounded-full border-border shadow-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    handleSendMessage(e);
                  }
                }}
                disabled={isLoading || isRecording}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading || isRecording}
                >
                  <Paperclip className="h-5 w-5" />
                </Button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <Button
                  type="button"
                  size="icon"
                  variant={isRecording ? 'destructive' : 'ghost'}
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isLoading}
                >
                  {isRecording ? <MicOff className="h-5 w-5 animate-pulse" /> : <Mic className="h-5 w-5" />}
                </Button>
                <Button type="submit" size="icon" disabled={isLoading || isRecording || !input.trim()}>
                  <SendHorizontal className="h-5 w-5" />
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
