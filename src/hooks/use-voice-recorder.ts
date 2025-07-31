'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

type UseVoiceRecorderProps = {
  onRecordingComplete: (audioDataUri: string) => void;
  onError?: (error: Error) => void;
};

export function useVoiceRecorder({ onRecordingComplete, onError }: UseVoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startRecording = async () => {
    if (isRecording) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const options = { mimeType: 'audio/webm' };
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          onRecordingComplete(reader.result as string);
        };
        stopStream();
      };
      
      mediaRecorder.onerror = (event: Event) => {
        const errorEvent = event as ErrorEvent;
        const error = new Error(`MediaRecorder error: ${errorEvent.error.name}`);
        if(onError) onError(error);
        console.error('MediaRecorder error:', error);
        stopStream();
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error starting recording');
      if (onError) onError(error);
      console.error('Error starting recording:', error);
      stopStream();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  useEffect(() => {
    return () => {
      stopStream();
    };
  }, [stopStream]);

  return { isRecording, startRecording, stopRecording };
}
