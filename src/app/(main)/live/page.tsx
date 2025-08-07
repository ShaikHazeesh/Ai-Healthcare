
'use client';

import { liveInteraction } from '@/ai/flows/live-interaction';
import { generateAudio } from '@/ai/flows/generate-audio';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
  Loader,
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
  const audioRef = useRef<HTMLAudioElement>(null);

  const [aiResponse, setAiResponse] = useState('...');
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [language, setLanguage] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (audioDataUri && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Error playing audio:", e));
    }
  }, [audioDataUri]);
  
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

  const startCamera = useCallback(async () => {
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
            description: 'Please enable camera permissions in your browser settings to use this feature.',
        });
    }
  }, [stopCamera, toast]);
  

  const requestInitialPermissions = useCallback(async () => {
      try {
        // Quietly ask for permissions. We won't use the stream now, but this prompts the user.
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        // Immediately stop the tracks because we only wanted to request permissions.
        stream.getTracks().forEach(track => track.stop());
        setHasCameraPermission(true);
      } catch (error) {
        console.error("Permission prompt was denied or failed:", error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Permissions Required',
          description:
            'This page requires camera and microphone access. Please enable them in your browser settings.',
        });
      }
  }, [toast]);


  useEffect(() => {
    const startConversation = async () => {
        await requestInitialPermissions();
        const welcomeMessage = "Welcome to your live health assistant! Click the microphone to start speaking.";
        setAiResponse(welcomeMessage);
        setTranscript(`AI: ${welcomeMessage}`);
        setIsProcessing(true); // Set loading state while TTS generates
        try {
            const audioResult = await generateAudio({ text: welcomeMessage });
            setAudioDataUri(audioResult.audioDataUri);
        } catch (error) {
            console.error("Failed to generate initial greeting audio", error);
            // Don't show a toast for this, as it might be a rate limit issue.
            // The text will still appear.
        } finally {
            setIsProcessing(false);
        }
    };
    startConversation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUserSpeech = async (userAudioDataUri: string) => {
    setIsProcessing(true);
    setAiResponse('Thinking...');
    setAudioDataUri(null);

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
      const currentTranscript = transcript + '\nUser: [speaking]';
      setTranscript(currentTranscript);

      const result = await liveInteraction({
        audioDataUri: userAudioDataUri,
        videoFrameDataUri,
        fullTranscript: currentTranscript,
        language: language,
      });

      if (result.detectedLanguage && !language) {
          setLanguage(result.detectedLanguage);
      }

      setAiResponse(result.response);
      setTranscript((prev) => `${prev}\nAI: ${result.response}`);

      const audioResult = await generateAudio({ text: result.response });
      setAudioDataUri(audioResult.audioDataUri);

    } catch (error) {
      console.error('Live interaction failed:', error);
      const errorMessage = "I'm sorry, I couldn't get a response. Please try again.";
      setAiResponse(errorMessage);
       try {
        const audioResult = await generateAudio({ text: errorMessage });
        setAudioDataUri(audioResult.audioDataUri);
      } catch (audioError) {
        console.error('Failed to generate error audio:', audioError);
      }
      toast({
        variant: 'destructive',
        title: 'Interaction Failed',
        description: 'Could not get a response from the AI. This could be due to API rate limits.',
      });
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
  
  const toggleCamera = () => {
    if (isCameraOn) {
      stopCamera();
    } else {
      startCamera();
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
          <ThemeToggle />
        </div>
      </header>

      <Card className="w-full max-w-4xl h-auto aspect-video overflow-hidden shadow-2xl bg-muted">
        <CardContent className="p-0 relative w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              className={cn(
                "w-full h-full object-cover",
                isCameraOn ? 'visible' : 'invisible'
                )}
              autoPlay
              muted
              playsInline
            />
            {!isCameraOn && (
              <div className="absolute flex flex-col items-center justify-center text-muted-foreground">
                  <User className="w-24 h-24" />
                  <p className="mt-4 text-lg">Camera is a privacy feature. Click the video icon to turn it on.</p>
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

      <div className="w-full max-w-4xl mt-4 p-4 bg-muted/50 rounded-lg text-center min-h-[6rem] flex items-center justify-center">
        <p className="text-2xl font-medium text-foreground">
          {isProcessing && aiResponse === 'Thinking...' ? <Loader className="animate-spin" /> : aiResponse}
        </p>
      </div>

      <footer className="absolute bottom-0 flex w-full flex-col items-center gap-4 p-4">
        <div className="flex items-center gap-4">
          <Button
            size="icon"
            variant={isCameraOn ? 'secondary' : 'outline'}
            onClick={toggleCamera}
            className="rounded-full h-14 w-14"
            aria-label={isCameraOn ? 'Turn camera off' : 'Turn camera on'}
          >
            {isCameraOn ? <Video /> : <VideoOff />}
          </Button>
          <Button
            size="icon"
            variant={isRecording ? 'destructive' : 'default'}
            onClick={isRecording ? stopRecording : startRecording}
            className="rounded-full h-20 w-20"
            disabled={isProcessing}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
          >
            {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
          </Button>
          <div className="w-14" />
        </div>
        <p className="text-xs text-muted-foreground">For your privacy, camera and microphone are off by default.</p>
      </footer>
      {audioDataUri && <audio ref={audioRef} src={audioDataUri} autoPlay />}
    </div>
  );
}
