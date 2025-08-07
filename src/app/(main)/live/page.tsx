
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
  HeartPulse,
  Mic,
  MicOff,
  Video,
  VideoOff,
  User,
  AlertTriangle,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, useCallback } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LivePage() {
  const { toast } = useToast();
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [aiResponse, setAiResponse] = useState('...');
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');

  const handleUserSpeech = async (audioDataUri: string) => {
    setIsProcessing(true);
    setAiResponse('Thinking...');

    let videoFrameDataUri: string | undefined = undefined;

    if (isCameraOn && videoRef.current && videoRef.current.srcObject) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        videoFrameDataUri = canvas.toDataURL('image/jpeg');
      }
    }

    try {
      // For the transcript, we don't have the user's speech yet, so we add a placeholder.
      const currentTranscript = transcript + '\nUser: [speaking]';

      const result = await liveInteraction({
        audioDataUri,
        videoFrameDataUri,
        fullTranscript: currentTranscript,
        language: 'en', // Placeholder - this should come from the language selector
      });
      setAiResponse(result.response);
      // We don't know what the user actually said, so we can't accurately update the transcript here.
      // A more advanced implementation would use a speech-to-text API first.
      // For now, we'll just log the AI's response.
      setTranscript((prev) => `${prev}\nAI: ${result.response}`);
    } catch (error) {
      console.error('Live interaction failed:', error);
      toast({
        variant: 'destructive',
        title: 'Interaction Failed',
        description: 'Could not get a response from the AI.',
      });
       setAiResponse("I'm sorry, I couldn't get a response. Please try again.");
    }

    setIsProcessing(false);
  };

  const { isRecording, startRecording, stopRecording } = useVoiceRecorder({
    onRecordingComplete: handleUserSpeech,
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

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  }, []);


  const getCameraPermission = useCallback(async () => {
      if (!('mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices)) {
           toast({
                variant: 'destructive',
                title: 'Camera Not Supported',
                description: 'Your browser does not support camera access.',
            });
            setHasCameraPermission(false);
            return;
      }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setHasCameraPermission(true);
      setIsCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      setIsCameraOn(false);
      stopCamera();
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description:
          'Please enable camera permissions in your browser settings to use this feature.',
      });
    }
  }, [stopCamera, toast]);

  const toggleCamera = () => {
    if (isCameraOn) {
      stopCamera();
    } else {
      getCameraPermission();
    }
  };
  
    useEffect(() => {
    // Cleanup camera on component unmount
    return () => {
      stopCamera();
    };
  }, [stopCamera]);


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

      <Card className="w-full max-w-4xl h-auto aspect-video overflow-hidden shadow-2xl bg-muted">
        <CardContent className="p-0 relative w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              className={cn(
                "w-full h-full object-cover",
                isCameraOn && hasCameraPermission ? 'visible' : 'invisible'
                )}
              autoPlay
              muted
              playsInline
            />
            {(!isCameraOn || hasCameraPermission === null || hasCameraPermission === false) && (
              <div className="absolute flex flex-col items-center justify-center text-muted-foreground">
                  <User className="w-24 h-24" />
                  <p className="mt-4 text-lg">Camera is off</p>
              </div>
            )}
             {hasCameraPermission === false && (
              <Alert variant="destructive" className="absolute bottom-4 left-4 right-4 w-auto">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Camera Access Denied</AlertTitle>
                <AlertDescription>
                  Please allow camera access in your browser settings to use this feature.
                </AlertDescription>
              </Alert>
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
            variant={isCameraOn ? 'secondary' : 'outline'}
            onClick={toggleCamera}
            className="rounded-full h-14 w-14"
          >
            {isCameraOn ? <Video /> : <VideoOff />}
          </Button>
          <Button
            size="icon"
            variant={isRecording ? 'destructive' : 'default'}
            onClick={isRecording ? stopRecording : startRecording}
            className="rounded-full h-20 w-20"
            disabled={isProcessing}
          >
            {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
          </Button>
          <div className="w-14" />
        </div>
      </footer>
    </div>
  );
}
