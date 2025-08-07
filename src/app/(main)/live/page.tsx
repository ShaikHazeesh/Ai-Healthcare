'use client';

import { liveInteraction } from '@/ai/flows/live-interaction';
import { ThemeToggle } from '@/components/theme-toggle';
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
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LanguageSelector } from '@/components/settings/language-selector';
import { useToast } from '@/hooks/use-toast';
import { useVoiceRecorder } from '@/hooks/use-voice-recorder';
import { cn } from '@/lib/utils';
import {
  AlertTriangle,
  HeartPulse,
  Mic,
  MicOff,
  Video,
  VideoOff,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LivePage() {
  const { toast } = useToast();
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [aiResponse, setAiResponse] = useState('...');
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');

  // This is a placeholder for a real speech-to-text implementation
  const handleUserSpeech = async (audioDataUri: string) => {
    if (!isCameraOn || !videoRef.current) {
        toast({
            variant: 'destructive',
            title: 'Camera is Off',
            description: 'Please turn on your camera to interact.',
        });
        return;
    }
    
    setIsProcessing(true);

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const context = canvas.getContext('2d');
    if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const videoFrameDataUri = canvas.toDataURL('image/jpeg');

        try {
            const result = await liveInteraction({
                audioDataUri,
                videoFrameDataUri,
                fullTranscript: transcript, 
                language: 'en', // Placeholder
            });
            setAiResponse(result.response);
            // In a real app, you'd get the transcribed text back and append it
            // For now, we'll just log the AI response.
            setTranscript(prev => `${prev}\nAI: ${result.response}`);
        } catch (error) {
            console.error('Live interaction failed:', error);
            toast({
                variant: 'destructive',
                title: 'Interaction Failed',
                description: 'Could not get a response from the AI.',
            });
        }
    }
    setIsProcessing(false);
  };

  const { isRecording, startRecording, stopRecording } = useVoiceRecorder({
    onRecordingComplete: (audioDataUri: string) => {
      // Now we pass the actual audio data to be processed
      handleUserSpeech(audioDataUri);
    },
    onError: (error) => {
      toast({
        variant: 'destructive',
        title: 'Recording Error',
        description:
          error.message ||
          'Could not start recording. Please check microphone permissions.',
      });
    },
  });

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description:
            'Please enable camera permissions in your browser settings to use this feature.',
        });
      }
    };
    getCameraPermission();

    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
        }
    }
  }, []);

  const toggleCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getVideoTracks().forEach(track => {
        track.enabled = !isCameraOn;
      });
      setIsCameraOn(!isCameraOn);
    }
  };

  return (
    <div className="relative flex h-screen w-full flex-col items-center justify-center bg-background">
      <header className="absolute top-0 flex w-full items-center justify-between p-4">
        <Link
          href="/chat"
          className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
        >
          <HeartPulse className="h-5 w-5 transition-all group-hover:scale-110" />
          <span className="sr-only">HealthAI Assistant</span>
        </Link>
        <div className="flex items-center gap-4">
          <LanguageSelector />
          <ThemeToggle />
        </div>
      </header>

      <Card className="w-full max-w-4xl h-auto aspect-video overflow-hidden shadow-2xl">
        <CardContent className="p-0 relative w-full h-full">
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
          />
          {!hasCameraPermission && (
            <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
              <Alert variant="destructive" className="max-w-md">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>
                  Please allow camera access in your browser to use this
                  feature.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="w-full max-w-4xl mt-4 p-4 bg-muted/50 rounded-lg text-center">
        <p className="text-2xl font-medium text-foreground">
          {isProcessing ? 'Thinking...' : aiResponse}
        </p>
      </div>

      <footer className="absolute bottom-0 flex w-full flex-col items-center gap-4 p-4">
        <div className="flex items-center gap-4">
          <Button
            size="icon"
            variant={isCameraOn ? 'secondary' : 'destructive'}
            onClick={toggleCamera}
            className="rounded-full h-14 w-14"
            disabled={!hasCameraPermission}
          >
            {isCameraOn ? <Video /> : <VideoOff />}
          </Button>
          <Button
            size="icon"
            variant={isRecording ? 'destructive' : 'default'}
            onClick={isRecording ? stopRecording : startRecording}
            className="rounded-full h-20 w-20"
            disabled={!hasCameraPermission || isProcessing}
          >
            {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
          </Button>
          <div className="w-14" />
        </div>
      </footer>
    </div>
  );
}
